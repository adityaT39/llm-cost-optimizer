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

const atLeast = (score: number | undefined, minimum: number) =>
  score !== undefined && score >= minimum;

/** Tier each task's own benchmarks point to, before the overall ability check. */
const taskRules: Record<TaskType, (scores: Scores) => Tier> = {
  chat: ({ arenaText, intelligenceIndex }) => {
    if (atLeast(arenaText, 1500) || atLeast(intelligenceIndex, 55))
      return "frontier";
    if (atLeast(arenaText, 1450) || atLeast(intelligenceIndex, 30))
      return "strong";
    return "basic";
  },

  extraction: ({ documentWork }) => {
    if (documentWork === undefined) return "basic";
    if (documentWork >= 40) return "frontier";
    if (documentWork >= 35) return "strong";
    return documentWork >= 15 ? "basic" : "unfit";
  },

  summarisation: ({ documentWork, nonHallucination, longContext }) => {
    const faithful = atLeast(nonHallucination, 30);
    if (faithful && atLeast(documentWork, 40)) return "frontier";
    if (faithful && atLeast(documentWork, 35)) return "strong";
    return atLeast(documentWork, 15) || atLeast(longContext, 65)
      ? "basic"
      : "unfit";
  },

  rag: ({ documentWork, nonHallucination, longContext }) => {
    if (atLeast(nonHallucination, 60) && atLeast(documentWork, 40))
      return "frontier";
    if (atLeast(nonHallucination, 30) && atLeast(documentWork, 35))
      return "strong";
    return atLeast(documentWork, 15) || atLeast(longContext, 65)
      ? "basic"
      : "unfit";
  },

  coding: ({ terminalBench4, terminalBench2 }) => {
    if (atLeast(terminalBench4, 60)) return "frontier";
    if (atLeast(terminalBench4, 30)) return "strong";
    return atLeast(terminalBench4, 5) || atLeast(terminalBench2, 40)
      ? "basic"
      : "unfit";
  },

  agentic: ({ automationBench }) => {
    if (atLeast(automationBench, 80)) return "frontier";
    if (atLeast(automationBench, 50)) return "strong";
    return atLeast(automationBench, 25) ? "basic" : "unfit";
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
