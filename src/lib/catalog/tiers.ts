import { MODELS } from "./models";
import { SCORES, type Scores } from "./scores";

export const TASKS = {
  chat: "Chat",
  extraction: "Classification or extraction",
  summarisation: "Summarisation",
  coding: "Code generation",
  rag: "RAG or Q&A",
  agentic: "Agentic or multi-step",
} as const;

export type TaskType = keyof typeof TASKS;

/** Best first. "unfit" models are never recommended for the task. */
export const TIERS = ["frontier", "strong", "basic", "unfit"] as const;
export type Tier = (typeof TIERS)[number];

/** Overall ability a model needs before one good benchmark can lift it. */
export const MIN_INDEX = { frontier: 50, strong: 30 } as const;

/** The scores each task's rule asks for. MODEL_TIERS.md prints them from here. */
export const CUTOFFS = {
  chat: {
    arenaText: { frontier: 1500, strong: 1450 },
    intelligenceIndex: { frontier: 55, strong: 30 },
  },
  documentWork: { frontier: 40, strong: 35, basic: 15 },
  longContext: { basic: 65 },
  summaryNonHallucination: 30,
  ragNonHallucination: { frontier: 60, strong: 30 },
  terminalBench4: { frontier: 60, strong: 30, basic: 5 },
  terminalBench2: { basic: 40 },
  automationBench: { frontier: 80, strong: 50, basic: 25 },
} as const;

const atLeast = (score: number | undefined, minimum: number) =>
  score !== undefined && score >= minimum;

const { chat, documentWork: docs, terminalBench4: terminal } = CUTOFFS;

/** Tier each task's own benchmarks point to, before the overall ability check. */
const taskRules: Record<TaskType, (scores: Scores) => Tier> = {
  chat: ({ arenaText, intelligenceIndex }) => {
    if (
      atLeast(arenaText, chat.arenaText.frontier) ||
      atLeast(intelligenceIndex, chat.intelligenceIndex.frontier)
    )
      return "frontier";
    if (
      atLeast(arenaText, chat.arenaText.strong) ||
      atLeast(intelligenceIndex, chat.intelligenceIndex.strong)
    )
      return "strong";
    return "basic";
  },

  extraction: ({ documentWork }) => {
    if (documentWork === undefined) return "basic";
    if (documentWork >= docs.frontier) return "frontier";
    if (documentWork >= docs.strong) return "strong";
    return documentWork >= docs.basic ? "basic" : "unfit";
  },

  summarisation: ({ documentWork, nonHallucination, longContext }) => {
    const faithful = atLeast(nonHallucination, CUTOFFS.summaryNonHallucination);
    if (faithful && atLeast(documentWork, docs.frontier)) return "frontier";
    if (faithful && atLeast(documentWork, docs.strong)) return "strong";
    return atLeast(documentWork, docs.basic) ||
      atLeast(longContext, CUTOFFS.longContext.basic)
      ? "basic"
      : "unfit";
  },

  rag: ({ documentWork, nonHallucination, longContext }) => {
    if (
      atLeast(nonHallucination, CUTOFFS.ragNonHallucination.frontier) &&
      atLeast(documentWork, docs.frontier)
    )
      return "frontier";
    if (
      atLeast(nonHallucination, CUTOFFS.ragNonHallucination.strong) &&
      atLeast(documentWork, docs.strong)
    )
      return "strong";
    return atLeast(documentWork, docs.basic) ||
      atLeast(longContext, CUTOFFS.longContext.basic)
      ? "basic"
      : "unfit";
  },

  coding: ({ terminalBench4, terminalBench2 }) => {
    if (atLeast(terminalBench4, terminal.frontier)) return "frontier";
    if (atLeast(terminalBench4, terminal.strong)) return "strong";
    return atLeast(terminalBench4, terminal.basic) ||
      atLeast(terminalBench2, CUTOFFS.terminalBench2.basic)
      ? "basic"
      : "unfit";
  },

  agentic: ({ automationBench }) => {
    if (atLeast(automationBench, CUTOFFS.automationBench.frontier))
      return "frontier";
    if (atLeast(automationBench, CUTOFFS.automationBench.strong))
      return "strong";
    return atLeast(automationBench, CUTOFFS.automationBench.basic)
      ? "basic"
      : "unfit";
  },
};

export function meetsTier(tier: Tier, required: Tier): boolean {
  return TIERS.indexOf(tier) <= TIERS.indexOf(required);
}

export function tierFromScores(scores: Scores, task: TaskType): Tier {
  const tier = taskRules[task](scores);
  const index = scores.intelligenceIndex;
  if (meetsTier(tier, "frontier") && atLeast(index, MIN_INDEX.frontier))
    return "frontier";
  if (meetsTier(tier, "strong") && atLeast(index, MIN_INDEX.strong))
    return "strong";
  return meetsTier(tier, "basic") ? "basic" : "unfit";
}

/** Returns null for older models, which have prices but no tier. */
export function getTier(modelId: string, task: TaskType): Tier | null {
  const scores = SCORES[modelId];
  return scores ? tierFromScores(scores, task) : null;
}

/** Models that may be recommended: every one that has a tier. */
export const CURRENT_MODELS = MODELS.filter((model) => model.size !== "older");
