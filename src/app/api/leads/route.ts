import { describeError, startRequest } from "@/lib/api/respond";
import { hasDatabase } from "@/lib/db/client";
import { optimise } from "@/lib/engine/optimise";
import {
  type EmailOutcome,
  type LeadFailure,
  type LeadRequest,
  leadRequestSchema,
  type LeadResult,
} from "@/lib/leads/contract";
import { saveLead } from "@/lib/leads/save-lead";
import { sendEmail, writeEmail } from "@/lib/leads/send-email";
import { countUse } from "@/lib/limits/limits";
import { getVisitor } from "@/lib/limits/visitor";
import { getSiteUrl } from "@/lib/site-url";

const STATUS: Record<LeadFailure, number> = {
  off: 503,
  invalid: 400,
  limited: 429,
  failed: 500,
};

/** Saves the report, then emails its link if the address may still get one. */
async function saveAndSend(
  lead: LeadRequest,
): Promise<{ reportPath: string; email: EmailOutcome }> {
  const report = optimise(lead.workload);
  const reportPath = `/r/${await saveLead(lead, report.monthlySavings)}`;

  const mayEmail = await countUse("emailsPerAddress", lead.email.toLowerCase());
  const email = mayEmail
    ? await sendEmail(
        lead.email,
        writeEmail(lead.kind, report, getSiteUrl() + reportPath),
      )
    : "limited";
  return { reportPath, email };
}

/** Saves a report with the visitor's contact details, and emails them its link. */
export async function POST(request: Request) {
  const respond = startRequest("lead");
  const fail = (failure: LeadFailure, detail: string) =>
    respond<LeadResult>({ ok: false, failure }, STATUS[failure], detail);

  const lead = leadRequestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!lead.success) return fail("invalid", "broke the schema or not JSON");
  if (!hasDatabase()) return fail("off", "no database");

  try {
    if (!(await countUse("leadsPerVisitor", getVisitor(request)))) {
      return fail("limited", "too many forms from this visitor");
    }
    const saved = await saveAndSend(lead.data);
    return respond<LeadResult>(
      { ok: true, ...saved },
      200,
      `${lead.data.kind}, email ${saved.email}`,
    );
  } catch (error) {
    return fail("failed", describeError(error));
  }
}
