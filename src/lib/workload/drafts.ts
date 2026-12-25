import type { LineDraft } from "./schema";

export const EMPTY_LINE: LineDraft = {
  modelId: "",
  requestsPerMonth: "",
  inputTokens: "",
  outputTokens: "",
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixShare: "0",
  canWaitShare: "0",
};

/**
 * A support bot with a long system prompt, and nightly jobs that tag 200,000 tickets
 * a month. The bot must stay frontier, so the example shows more than a cheap swap.
 */
export const EXAMPLE_WORKLOAD: LineDraft[] = [
  {
    modelId: "gpt-6.3-astra",
    requestsPerMonth: "40,000",
    inputTokens: "3,000",
    outputTokens: "400",
    task: "chat",
    requirement: "frontier",
    repeatedPrefixShare: "70",
    canWaitShare: "0",
  },
  {
    modelId: "claude-sonnet-5.6",
    requestsPerMonth: "200,000",
    inputTokens: "600",
    outputTokens: "30",
    task: "extraction",
    requirement: "cheapest",
    repeatedPrefixShare: "50",
    canWaitShare: "100",
  },
];
