import { z } from "zod";
import { MODELS } from "../catalog/models";
import { TASKS, type TaskType } from "../catalog/tiers";
import type { Requirement, WorkloadLine } from "../engine/types";

export const MAX_LINES = 10;

/** Above this many input tokens some providers charge more, and we don't price that. */
export const MAX_TOKENS = 100_000;
const MAX_REQUESTS = 1_000_000_000;

export const REQUIREMENTS: Record<
  Requirement,
  { label: string; description: string }
> = {
  frontier: {
    label: "Must stay frontier",
    description: "Only top-rated models",
  },
  "good-enough": {
    label: "Good enough is fine",
    description: "Strong models or better",
  },
  cheapest: {
    label: "Cheapest that works",
    description: "Any model that can do the task",
  },
};

const format = (value: number) => value.toLocaleString("en-US");

const oneOf = <Value extends string>(values: Value[], error: string) =>
  z.enum(values, { error });

const count = (max: number) => {
  const error = `Enter a whole number from 1 to ${format(max)}.`;
  return z.number({ error }).int(error).min(1, error).max(max, error);
};

const share = () => {
  const error = "Enter a percentage from 0 to 100.";
  return z.number({ error }).min(0, error).max(1, error);
};

/** The rules for one line, whoever fills it in. The engine only sees lines that pass. */
export const workloadLineSchema = z.object({
  modelId: oneOf(
    MODELS.map(({ id }) => id),
    "Choose the model you use today.",
  ),
  requestsPerMonth: count(MAX_REQUESTS),
  inputTokens: count(MAX_TOKENS),
  outputTokens: count(MAX_TOKENS),
  task: oneOf(Object.keys(TASKS) as TaskType[], "Choose a task type."),
  requirement: oneOf(
    Object.keys(REQUIREMENTS) as Requirement[],
    "Choose the quality you need.",
  ),
  repeatedPrefixShare: share(),
  canWaitShare: share(),
}) satisfies z.ZodType<WorkloadLine>;

export type LineField = keyof WorkloadLine;

export const lineFieldSchema = z.enum(
  Object.keys(workloadLineSchema.shape) as LineField[],
);

/** A line as typed into the form. Shares are held as percentages, such as "60". */
export type LineDraft = Record<LineField, string>;

/** A line in the form, with the fields the AI guessed and the user hasn't changed. */
export type SavedLine = LineDraft & { guessed?: LineField[] };

export type LineErrors = Partial<Record<LineField, string>>;

const PLAIN_NUMBER = /^\d+(\.\d+)?$/;
const NUMBER_WITH_COMMAS = /^\d{1,3}(,\d{3})+$/;

/**
 * Reads "40,000" as 40000. Anything else becomes NaN and fails the rules, so
 * "1,5" and "0x10" are rejected instead of being read as some other number.
 */
function toNumber(text: string): number {
  const trimmed = text.trim();
  if (NUMBER_WITH_COMMAS.test(trimmed))
    return Number(trimmed.replaceAll(",", ""));
  return PLAIN_NUMBER.test(trimmed) ? Number(trimmed) : NaN;
}

/** "1.000" may mean one or one thousand, so counts can't have a decimal point. */
const toCount = (text: string) => (text.includes(".") ? NaN : toNumber(text));

const toShare = (text: string) => toNumber(text.replace(/%\s*$/, "")) / 100;

const { shape } = workloadLineSchema;
const countText = z.string().transform(toCount);
const percentText = z.string().transform(toShare);

const lineDraftSchema = workloadLineSchema.extend({
  requestsPerMonth: countText.pipe(shape.requestsPerMonth),
  inputTokens: countText.pipe(shape.inputTokens),
  outputTokens: countText.pipe(shape.outputTokens),
  repeatedPrefixShare: percentText.pipe(shape.repeatedPrefixShare),
  canWaitShare: percentText.pipe(shape.canWaitShare),
});

export type ParsedLine =
  { ok: true; line: WorkloadLine } | { ok: false; errors: LineErrors };

export function parseLine(draft: LineDraft): ParsedLine {
  const result = lineDraftSchema.safeParse(draft);
  if (result.success) return { ok: true, line: result.data };

  const errors: LineErrors = {};
  for (const { path, message } of result.error.issues) {
    errors[path[0] as LineField] ??= message;
  }
  return { ok: false, errors };
}

/** Returns null unless every line is complete and valid. */
export function parseWorkload(drafts: LineDraft[]): WorkloadLine[] | null {
  const lines = drafts
    .map(parseLine)
    .flatMap((result) => (result.ok ? [result.line] : []));
  return lines.length > 0 && lines.length === drafts.length ? lines : null;
}
