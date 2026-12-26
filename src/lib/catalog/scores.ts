/**
 * Published benchmark results behind the quality tiers.
 * Scores were read from each source page on the dates below. A missing score means
 * the page did not publish one, and is never filled in with a guess.
 */
export const SCORES_CHECKED_ON = "2026-12-26";
/** The Arena page could not be read again on that date, so its scores are older. */
export const ARENA_CHECKED_ON = "2026-12-23";

export const ARENA_URL = "https://arena.ai/leaderboard/text";
export const METHODOLOGY_URL =
  "https://artificialanalysis.ai/methodology/intelligence-benchmarking";

export interface Scores {
  /** Artificial Analysis page that holds every score except arenaText. */
  url: string;
  /** Artificial Analysis Intelligence Index v5.1: overall ability. */
  intelligenceIndex?: number;
  /** Arena text score: which answers people prefer in blind comparisons. */
  arenaText?: number;
  /** GDP.pdf v1.1: % of professional document tasks that meet every criterion. */
  documentWork?: number;
  /** AA-LCR v1.1: % correct on long-context reasoning. */
  longContext?: number;
  /** AA-Omniscience v1.1: % of unknown answers the model declines to invent. */
  nonHallucination?: number;
  /** Terminal-Bench 4.1: % of command-line engineering tasks solved. */
  terminalBench4?: number;
  /** Terminal-Bench 2.1: the older, easier version. */
  terminalBench2?: number;
  /** AutomationBench-AA v1.5: % on multi-step business workflows. */
  automationBench?: number;
}

export const SCORES: Readonly<Record<string, Scores>> = {
  "gpt-6.3-astra": {
    url: "https://artificialanalysis.ai/models/gpt-6-3-astra",
    intelligenceIndex: 61,
    arenaText: 1552,
    documentWork: 47.6,
    nonHallucination: 36.0,
    terminalBench4: 66.2,
    automationBench: 82.4,
  },
  "gpt-6.2-sol": {
    url: "https://artificialanalysis.ai/models/gpt-6-2-sol",
    intelligenceIndex: 54,
    documentWork: 44.8,
    nonHallucination: 44.57,
    terminalBench4: 60.1,
    automationBench: 68.9,
  },
  "gpt-6.1-terra": {
    url: "https://artificialanalysis.ai/models/gpt-6-1-terra",
    intelligenceIndex: 47,
    documentWork: 42.6,
    longContext: 82.7,
    nonHallucination: 65.5,
    terminalBench4: 56.6,
    automationBench: 64.0,
  },
  "gpt-6-luna": {
    url: "https://artificialanalysis.ai/models/gpt-6-luna",
    intelligenceIndex: 24,
    documentWork: 39.4,
    longContext: 83.3,
    nonHallucination: 20.65,
    terminalBench4: 12.6,
    automationBench: 45.9,
  },
  "claude-fable-5.2": {
    url: "https://artificialanalysis.ai/models/claude-fable-5-2",
    intelligenceIndex: 62,
    arenaText: 1506,
    documentWork: 43.6,
    longContext: 83.3,
    nonHallucination: 40.73,
    terminalBench4: 62.1,
    automationBench: 81.3,
  },
  "claude-opus-5.6": {
    url: "https://artificialanalysis.ai/models/claude-opus-5-6",
    intelligenceIndex: 65,
    documentWork: 42.0,
    nonHallucination: 69.05,
    terminalBench4: 73.7,
    automationBench: 91.8,
  },
  "claude-sonnet-5.6": {
    url: "https://artificialanalysis.ai/models/claude-sonnet-5-6",
    intelligenceIndex: 59,
    documentWork: 39.2,
    nonHallucination: 65.38,
    terminalBench4: 62.6,
    automationBench: 83.4,
  },
  "claude-haiku-5.5": {
    url: "https://artificialanalysis.ai/models/claude-haiku-5-5",
    intelligenceIndex: 34,
    documentWork: 35.8,
    longContext: 82.7,
    nonHallucination: 65.77,
    terminalBench4: 34.3,
    automationBench: 45.9,
  },
  "gemini-4-carbon": {
    url: "https://artificialanalysis.ai/models/gemini-4-carbon",
    intelligenceIndex: 55,
    arenaText: 1528,
    documentWork: 41.2,
    nonHallucination: 88.58,
    terminalBench4: 66.7,
    automationBench: 77.5,
  },
  "gemini-4-neon": {
    url: "https://artificialanalysis.ai/models/gemini-4-neon",
    intelligenceIndex: 59,
    arenaText: 1514,
    documentWork: 41.0,
    nonHallucination: 85.58,
    terminalBench4: 65.2,
    automationBench: 89.3,
  },
  "gemini-4-hydrogen": {
    url: "https://artificialanalysis.ai/models/gemini-4-hydrogen",
    intelligenceIndex: 51,
    documentWork: 38.0,
    nonHallucination: 91.52,
    terminalBench4: 56.1,
    automationBench: 85.4,
  },
  "gemini-3.5-flash-lite": {
    url: "https://artificialanalysis.ai/models/gemini-3-5-flash-lite",
    longContext: 76.0,
    nonHallucination: 73.29,
    terminalBench4: 1.0,
    terminalBench2: 53.6,
    automationBench: 34.1,
  },
  "mistral-large-4": {
    url: "https://artificialanalysis.ai/models/mistral-large-4",
    intelligenceIndex: 24,
    documentWork: 32.2,
    nonHallucination: 71.8,
    terminalBench4: 24.7,
    automationBench: 58.8,
  },
  "mistral-5-flash": {
    url: "https://artificialanalysis.ai/models/mistral-5-0-flash",
    intelligenceIndex: 37,
    documentWork: 47.8,
    nonHallucination: 54.9,
    terminalBench4: 44.4,
    automationBench: 79.3,
  },
  "mistral-5-nano": {
    url: "https://artificialanalysis.ai/models/mistral-5-0-nano",
    intelligenceIndex: 34,
    documentWork: 45.6,
    nonHallucination: 82.37,
    terminalBench4: 33.8,
    automationBench: 75.2,
  },
  "deepseek-v4-pro": {
    url: "https://artificialanalysis.ai/models/deepseek-v4-pro",
    arenaText: 1459,
    longContext: 80.3,
    nonHallucination: 5.9,
    terminalBench4: 14.1,
    terminalBench2: 78.7,
    automationBench: 52.7,
  },
  "deepseek-flash": {
    url: "https://artificialanalysis.ai/models/deepseek-v4-1-flash",
    intelligenceIndex: 40,
    documentWork: 38.8,
    nonHallucination: 35.82,
    terminalBench4: 55.6,
    automationBench: 75.8,
  },
  "muse-spark-open": {
    url: "https://artificialanalysis.ai/models/muse-spark-open",
    documentWork: 29.2,
    longContext: 78.3,
    nonHallucination: 72.0,
    terminalBench4: 8.1,
    terminalBench2: 76.4,
    automationBench: 41.3,
  },
  "muse-glimmer-30b": {
    url: "https://artificialanalysis.ai/models/muse-glimmer",
    intelligenceIndex: 6,
    documentWork: 18.8,
    longContext: 83.3,
    nonHallucination: 16.43,
    terminalBench4: 0.5,
    terminalBench2: 51.7,
    automationBench: 7.1,
  },
  "qwen3.5-9b": {
    url: "https://artificialanalysis.ai/models/qwen3-5-9b",
    longContext: 70.0,
    terminalBench4: 0.5,
    terminalBench2: 29.2,
  },
};
