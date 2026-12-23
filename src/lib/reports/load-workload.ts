import { z } from "zod";
import { getDatabase, hasDatabase } from "../db/client";
import type { WorkloadLine } from "../engine/types";
import { workloadLineSchema } from "../workload/schema";

const REPORT_ID = /^[\w-]{16}$/;

/** Reads a saved report's workload. Contact details live in another table. */
export async function loadWorkload(id: string): Promise<WorkloadLine[] | null> {
  if (!REPORT_ID.test(id) || !hasDatabase()) return null;

  const { rows } = await getDatabase().query<{ workload: unknown }>(
    "select workload from reports where id = $1",
    [id],
  );
  if (rows.length === 0) return null;
  return z.array(workloadLineSchema).parse(rows[0].workload);
}
