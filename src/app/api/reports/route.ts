import { readJson } from "@/lib/api/read-json";
import { describeError, startRequest } from "@/lib/api/respond";
import { hasDatabase } from "@/lib/db/client";
import { countUse } from "@/lib/limits/limits";
import { getVisitor } from "@/lib/limits/visitor";
import {
  reportRequestSchema,
  type ReportResult,
  SAVE_FAILURE_STATUS,
  type SaveFailure,
} from "@/lib/reports/contract";
import { saveReport } from "@/lib/reports/save-report";

/** Saves a report under its own link. It asks for no contact details. */
export async function POST(request: Request) {
  const respond = startRequest("report");
  const fail = (failure: SaveFailure, detail: string) =>
    respond<ReportResult>(
      { ok: false, failure },
      SAVE_FAILURE_STATUS[failure],
      detail,
    );

  const body = reportRequestSchema.safeParse(await readJson(request));
  if (!body.success) return fail("invalid", "broke the schema or not JSON");
  if (!hasDatabase()) return fail("off", "no database");

  try {
    if (!(await countUse("reportsPerVisitor", getVisitor(request)))) {
      return fail("limited", "too many reports from this visitor");
    }
    const id = await saveReport(body.data.workload);
    return respond<ReportResult>(
      { ok: true, reportPath: `/r/${id}` },
      200,
      "saved",
    );
  } catch (error) {
    return fail("failed", describeError(error));
  }
}
