import { z } from "zod";
import { TASKS, type TaskType } from "../catalog/tiers";
import { MODELS } from "../catalog/models";
import type { Requirement } from "../engine/types";
import { lineFieldSchema, MAX_LINES, REQUIREMENTS } from "../workload/schema";

export const PERIODS = ["hour", "day", "week", "month", "year"] as const;
export type Period = (typeof PERIODS)[number];

const amount = z.number().nullable();

/**
 * What the model must return. Null means "the text gives no clue", and code then
 * decides what to do. The model never converts to a monthly figure or a cost.
 */
const extractedWorkloadSchema = z.strictObject({
  modelId: z.enum(MODELS.map(({ id }) => id)).nullable(),
  task: z.enum(Object.keys(TASKS) as TaskType[]),
  requirement: z.enum(Object.keys(REQUIREMENTS) as Requirement[]).nullable(),
  requests: amount,
  requestsPer: z.enum(PERIODS).nullable(),
  inputTokens: amount,
  outputTokens: amount,
  repeatedPrefixPercent: amount,
  canWaitPercent: amount,
  statedFields: z.array(lineFieldSchema),
});

const outputSchema = z.strictObject({
  workloads: z.array(extractedWorkloadSchema),
});

/**
 * The schema sent to the AI service. Limits aren't in it, because the service
 * doesn't say that it enforces them. `parseOutput` checks those.
 */
export const OUTPUT_JSON_SCHEMA = z.toJSONSchema(outputSchema);

const isAmount = (value: number | null) => value === null || value >= 0;
const isPercent = (value: number | null) =>
  value === null || (value >= 0 && value <= 100);

const checkedOutputSchema = outputSchema.extend({
  workloads: z
    .array(
      extractedWorkloadSchema.refine(
        (workload) =>
          isAmount(workload.requests) &&
          isAmount(workload.inputTokens) &&
          isAmount(workload.outputTokens) &&
          isPercent(workload.repeatedPrefixPercent) &&
          isPercent(workload.canWaitPercent),
        "A number is negative, or a percentage is over 100",
      ),
    )
    .max(MAX_LINES),
});

export type ExtractedWorkload = z.infer<typeof extractedWorkloadSchema>;

/** Returns null if the text isn't JSON or breaks the schema in any way. */
export function parseOutput(text: string): ExtractedWorkload[] | null {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return null;
  }
  const result = checkedOutputSchema.safeParse(json);
  return result.success ? result.data.workloads : null;
}
