import { randomBytes } from "node:crypto";
import { getDatabase } from "../db/client";
import type { WorkloadLine } from "../engine/types";

/** Anyone with the link can open a report, so its ID must be impossible to guess. */
export const createReportId = () => randomBytes(12).toString("base64url");

/** Saves a report without any contact details, and returns its ID. */
export async function saveReport(workload: WorkloadLine[]): Promise<string> {
  const id = createReportId();
  await getDatabase().query(
    "insert into reports (id, workload) values ($1, $2)",
    [id, JSON.stringify(workload)],
  );
  return id;
}
