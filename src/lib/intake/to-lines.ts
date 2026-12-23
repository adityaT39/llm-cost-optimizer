import type { TaskType } from "../catalog/tiers";
import type { LineDraft, LineField, SavedLine } from "../workload/schema";
import type { ExtractedWorkload, Period } from "./output-schema";

const PERIODS_PER_MONTH: Record<Period, number> = {
  hour: (365 * 24) / 12,
  day: 365 / 12,
  week: 365 / 7 / 12,
  month: 1,
  year: 1 / 12,
};

/**
 * Starting points when the text says nothing about length. They are our judgment
 * of an ordinary request, and the form always marks them as guesses.
 */
const TYPICAL_TOKENS: Record<TaskType, { input: number; output: number }> = {
  chat: { input: 1500, output: 300 },
  extraction: { input: 800, output: 50 },
  summarisation: { input: 4000, output: 400 },
  coding: { input: 3000, output: 800 },
  rag: { input: 4000, output: 400 },
  agentic: { input: 8000, output: 1000 },
};

const asText = (value: number) => Math.round(value).toLocaleString("en-US");

function requestsPerMonth({ requests, requestsPer }: ExtractedWorkload) {
  // There is no typical volume, so an unknown one is left for the user to fill in.
  if (requests === null) return "";
  const monthly = requests * PERIODS_PER_MONTH[requestsPer ?? "month"];
  // A few requests a year must not round down to none.
  return asText(requests > 0 ? Math.max(1, monthly) : 0);
}

/** Turns one extracted workload into a form line, and lists the values to check. */
export function toLine(workload: ExtractedWorkload): SavedLine {
  const typical = TYPICAL_TOKENS[workload.task];
  const draft: LineDraft = {
    modelId: workload.modelId ?? "",
    requestsPerMonth: requestsPerMonth(workload),
    inputTokens: asText(workload.inputTokens ?? typical.input),
    outputTokens: asText(workload.outputTokens ?? typical.output),
    task: workload.task,
    requirement: workload.requirement ?? "good-enough",
    // Assuming nothing repeats or can wait never overstates the savings.
    repeatedPrefixShare: asText(workload.repeatedPrefixPercent ?? 0),
    canWaitShare: asText(workload.canWaitPercent ?? 0),
  };

  const isUnclear: Partial<Record<LineField, boolean>> = {
    // "A nightly job that tags 200k tickets" may mean 200k a night or a month, so
    // the user checks every volume that wasn't given per month.
    requestsPerMonth: workload.requestsPer !== "month",
    inputTokens: workload.inputTokens === null,
    outputTokens: workload.outputTokens === null,
    requirement: workload.requirement === null,
    repeatedPrefixShare: workload.repeatedPrefixPercent === null,
    canWaitShare: workload.canWaitPercent === null,
  };
  // Anything the model doesn't claim to have read counts as a guess.
  const guessed = (Object.keys(draft) as LineField[]).filter(
    (field) =>
      draft[field] !== "" &&
      (isUnclear[field] || !workload.statedFields.includes(field)),
  );
  return { ...draft, guessed };
}
