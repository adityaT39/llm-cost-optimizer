import type { TaskType, Tier } from "../catalog/tiers";
import type { Requirement } from "./types";

/** Meterline's committed-use discount. The brief sets it at a flat 20% off list price. */
export const COMMITTED_DISCOUNT = 0.2;

/** Dollars a month. No change is suggested for less, and closer costs count as a tie. */
export const SMALLEST_SAVING_WORTH_A_CHANGE = 1;

/** Monthly savings, in dollars, that decide which message the report shows. */
export const LOW_SAVINGS_BELOW = 50;
export const HIGH_SAVINGS_ABOVE = 1000;

/** The lowest tier that satisfies each requirement. */
export const REQUIRED_TIER: Record<Requirement, Tier> = {
  frontier: "frontier",
  "good-enough": "strong",
  cheapest: "basic",
};

export const ROUTING_SOURCE_URL = "https://lmsys.org/blog/2024-07-01-routellm/";

/**
 * Share of requests assumed easy enough for a basic model.
 *
 * RouteLLM reached 95% of GPT-4 quality while sending 86% of MT Bench chats and
 * 46% of MMLU questions to a smaller model (ROUTING_SOURCE_URL).
 * Chat starts well below its result. The other shares are our judgment: lower
 * where one wrong step is harder to notice or spoils later steps.
 */
export const EASY_REQUEST_SHARE: Record<TaskType, number> = {
  chat: 0.5,
  extraction: 0.5,
  summarisation: 0.4,
  rag: 0.4,
  coding: 0.3,
  agentic: 0.2,
};
