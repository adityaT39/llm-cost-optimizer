import { cache } from "react";
import { getDatabase, hasDatabase } from "../db/client";
import type { WorkloadLine } from "../engine/types";
import { workloadSchema } from "./contract";

const REPORT_ID = /^[\w-]{16}$/;

/**
 * Reads a saved report's workload. Contact details live in another table. The
 * page and its link preview both need it, so one request reads it only once.
 */
export const loadWorkload = cache(async function loadWorkload(
  id: string,
): Promise<WorkloadLine[] | null> {
  if (!REPORT_ID.test(id) || !hasDatabase()) return null;

  const { rows } = await getDatabase().query<{ workload: unknown }>(
    "select workload from reports where id = $1",
    [id],
  );
  if (rows.length === 0) return null;
  return workloadSchema.parse(rows[0].workload);
});
