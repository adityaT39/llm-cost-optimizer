import type { Model } from "../catalog/types";
import type { TaskType, Tier } from "../catalog/tiers";

export type Requirement = "frontier" | "good-enough" | "cheapest";

/** One kind of work a team sends to an LLM. */
export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  /** Average per request, including the repeated prefix. */
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  requirement: Requirement;
  /** Share of input tokens that is the same in every request, from 0 to 1. */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24 hours, from 0 to 1. */
  canWaitShare: number;
}

/** How a line is served. Every lever changes one part of this. */
export interface ServingPlan {
  model: Model;
  /** Sends a share of easy requests to a cheaper model. */
  routing: { model: Model; easyShare: number } | null;
  caching: boolean;
  batch: boolean;
}

export const LEVERS = ["downgrade", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];

export interface AppliedLever {
  lever: Lever;
  monthlySavings: number;
  /** Levers whose savings are counted in this one, because it doesn't pay without them. */
  includes: Lever[];
  reason: string;
}

export interface ModelOption {
  model: Model;
  /** Null for an older model that has no tier. */
  tier: Tier | null;
  /** Cost of the whole line on this model at list price. */
  listMonthlyCost: number;
  /** The same, after caching and batch where they help. */
  monthlyCost: number;
  isCurrent: boolean;
  isRecommended: boolean;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: Model;
  /** List price. Assumes no caching or batch today, because the form doesn't ask. */
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  plan: ServingPlan;
  /** Only levers that save money, in the order they were applied. */
  levers: AppliedLever[];
  /**
   * What each lever would save if it were the only change to the current model.
   * These overlap, so they must never be added together.
   */
  savingsOnItsOwn: Record<Lever, number>;
  /** Up to three models that meet the requirement: the recommended one, then the cheapest. */
  options: ModelOption[];
  /** One sentence on why this change is recommended. */
  reason: string;
  /** What the user should know before keeping their current model. Often empty. */
  warnings: string[];
}

export type SavingsLevel = "low" | "medium" | "high";

export interface Report {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsByLever: Record<Lever, number>;
  /** Each lever alone, across all lines. These overlap, so never add them together. */
  savingsOnItsOwn: Record<Lever, number>;
  /** What Meterline's discount would take off the optimised cost. Not in the totals above. */
  committedCapacityMonthlySavings: number;
  savingsLevel: SavingsLevel;
}
