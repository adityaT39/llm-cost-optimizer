import { randomBytes } from "node:crypto";
import { getDatabase } from "../db/client";
import type { LeadRequest } from "./contract";

/** Saves the report and the contact details together, and returns the report's ID. */
export async function saveLead(
  lead: LeadRequest,
  monthlySavings: number,
): Promise<string> {
  // Anyone with the link can open the report, so the ID must be impossible to guess.
  const reportId = randomBytes(12).toString("base64url");
  await getDatabase().query(
    `with report as (
       insert into reports (id, workload) values ($1, $2) returning id
     )
     insert into leads
       (report_id, kind, email, company, role, spend_band, monthly_savings)
     select id, $3, $4, $5, $6, $7, $8 from report`,
    [
      reportId,
      JSON.stringify(lead.workload),
      lead.kind,
      lead.email,
      lead.company,
      lead.role,
      lead.spendBand,
      monthlySavings.toFixed(2),
    ],
  );
  return reportId;
}
