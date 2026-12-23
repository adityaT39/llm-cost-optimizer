import { readJson } from "@/lib/api/read-json";
import { describeError, startRequest } from "@/lib/api/respond";
import { hasDatabase } from "@/lib/db/client";
import { optimise } from "@/lib/engine/optimise";
import type { Report } from "@/lib/engine/types";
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

/** Emails the link if this address may still get one today. */
async function emailLink(
  lead: LeadRequest,
  report: Report,
  reportPath: string,
): Promise<EmailOutcome> {
  try {
    if (!(await countUse("emailsPerAddress", lead.email.toLowerCase()))) {
      return "limited";
    }
  } catch {
    // The report is already saved, so the visitor must still get its link.
    return "failed";
  }
  return sendEmail(
    lead.email,
    writeEmail(lead.kind, report, getSiteUrl() + reportPath),
  );
}

/** Saves a report with the visitor's contact details, and emails them its link. */
export async function POST(request: Request) {
  const respond = startRequest("lead");
  const fail = (failure: LeadFailure, detail: string) =>
    respond<LeadResult>({ ok: false, failure }, STATUS[failure], detail);

  const lead = leadRequestSchema.safeParse(await readJson(request));
  if (!lead.success) return fail("invalid", "broke the schema or not JSON");
  if (!hasDatabase()) return fail("off", "no database");

  try {
    if (!(await countUse("leadsPerVisitor", getVisitor(request)))) {
      return fail("limited", "too many forms from this visitor");
    }
    const report = optimise(lead.data.workload);
    const id = await saveLead(lead.data, report.monthlySavings);
    const reportPath = `/r/${id}`;
    const email = await emailLink(lead.data, report, reportPath);
    return respond<LeadResult>(
      { ok: true, reportPath, email },
      200,
      `${lead.data.kind}, email ${email}`,
    );
  } catch (error) {
    return fail("failed", describeError(error));
  }
}
