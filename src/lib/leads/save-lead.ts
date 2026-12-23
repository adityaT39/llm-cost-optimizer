import { getDatabase } from "../db/client";
import { createReportId } from "../reports/save-report";
import type { LeadRequest } from "./contract";

/** Saves the report and the contact details together, and returns the report's ID. */
export async function saveLead(
  lead: LeadRequest,
  monthlySavings: number,
): Promise<string> {
  const reportId = createReportId();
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
