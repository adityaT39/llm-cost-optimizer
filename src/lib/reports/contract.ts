import { z } from "zod";
import { MAX_LINES, workloadLineSchema } from "../workload/schema";

/** What the browser and /api/reports agree on. */

export const workloadSchema = z.array(workloadLineSchema).min(1).max(MAX_LINES);

export const reportRequestSchema = z.object({ workload: workloadSchema });
export type ReportRequest = z.infer<typeof reportRequestSchema>;

/** Where a saved report lives, such as "/r/abc". */
export const reportPathSchema = z.string().startsWith("/r/");

/** Ways saving can fail, whether or not contact details come with the report. */
export const SAVE_FAILURES = [
  /** No database is set up, so nothing can be saved. */
  "off",
  "invalid",
  /** This visitor saved too many times. */
  "limited",
  "failed",
] as const;

export type SaveFailure = (typeof SAVE_FAILURES)[number];

export const SAVE_FAILURE_STATUS: Record<SaveFailure, number> = {
  off: 503,
  invalid: 400,
  limited: 429,
  failed: 500,
};

export const failedSaveSchema = z.object({
  ok: z.literal(false),
  failure: z.enum(SAVE_FAILURES),
});

export const reportResultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), reportPath: reportPathSchema }),
  failedSaveSchema,
]);

export type ReportResult = z.infer<typeof reportResultSchema>;
