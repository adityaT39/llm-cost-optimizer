import type { Model, TokenPrice } from "./types";

const CHECKED_ON = "2026-12-26";

/** Used where a provider promises no exact value. Both err towards smaller savings. */
const CAUTIOUS_MIN_TOKENS = 1024;
const CAUTIOUS_LIFETIME_MINUTES = 5;

const half = ({ input, output }: TokenPrice): TokenPrice => ({
  input: input / 2,
  output: output / 2,
});

const OPENAI_PRICING = "https://developers.openai.com/api/docs/pricing";
/** The plain-text page, which also lists the older models. */
const OPENAI_PRICING_FULL = "https://developers.openai.com/api/docs/pricing.md";
const OPENAI_CACHING =
  "https://developers.openai.com/api/docs/guides/prompt-caching";

function openai(
  model: Pick<
    Model,
    "id" | "name" | "size" | "price" | "note" | "shutsDownOn"
  > & {
    cacheRead: number;
    /** GPT-6 models charge 1.25x input to store a prefix. Older models store it free. */
    cacheWrite?: number;
  },
): Model {
  const { cacheRead, cacheWrite, ...rest } = model;
  const sourceUrl =
    model.size === "older" ? OPENAI_PRICING_FULL : OPENAI_PRICING;
  return {
    ...rest,
    provider: "openai",
    cache: {
      read: cacheRead,
      write: cacheWrite ?? model.price.input,
      minTokens: 1024,
      lifetimeMinutes: cacheWrite ? 30 : CAUTIOUS_LIFETIME_MINUTES,
      sourceUrl: OPENAI_CACHING,
    },
    batch: { ...half(model.price), sourceUrl },
    sourceUrl,
    checkedOn: CHECKED_ON,
  };
}

const ANTHROPIC_PRICING =
  "https://platform.claude.com/docs/en/about-claude/pricing";
const ANTHROPIC_CACHING =
  "https://platform.claude.com/docs/en/build-with-claude/prompt-caching";

function anthropic(
  model: Pick<Model, "id" | "name" | "size" | "price" | "note"> & {
    cacheRead: number;
    cacheWrite: number;
    cacheMinTokens: number;
  },
): Model {
  const { cacheRead, cacheWrite, cacheMinTokens, ...rest } = model;
  return {
    ...rest,
    provider: "anthropic",
    cache: {
      read: cacheRead,
      write: cacheWrite,
      minTokens: cacheMinTokens,
      lifetimeMinutes: 5,
      sourceUrl: ANTHROPIC_CACHING,
    },
    batch: { ...half(model.price), sourceUrl: ANTHROPIC_PRICING },
    sourceUrl: ANTHROPIC_PRICING,
    checkedOn: CHECKED_ON,
  };
}

const GOOGLE_PRICING = "https://aistudio.google.com/docs/pricing";
const GOOGLE_CACHING = "https://aistudio.google.com/docs/caching";

function google(
  model: Pick<Model, "id" | "name" | "size" | "price" | "note"> & {
    cacheRead: number;
  },
): Model {
  const { cacheRead, ...rest } = model;
  return {
    ...rest,
    provider: "google",
    cache: {
      read: cacheRead,
      write: model.price.input,
      minTokens: 4096,
      lifetimeMinutes: CAUTIOUS_LIFETIME_MINUTES,
      sourceUrl: GOOGLE_CACHING,
      note: "Google publishes a 4,096-token minimum for Gemini 4 and 3.1 Pro. We assume the same for Gemini 3.5 Flash-Lite.",
    },
    batch: { ...half(model.price), sourceUrl: GOOGLE_PRICING },
    sourceUrl: GOOGLE_PRICING,
    checkedOn: CHECKED_ON,
  };
}

const MISTRAL_PRICING = "https://docs.mistral.ai/inference/pricing";
const MISTRAL_CACHING =
  "https://docs.mistral.ai/studio/conversations/advanced/prompt-caching";
const MISTRAL_BATCH = "https://docs.mistral.ai/studio-api/batch-processing";

function mistral(
  model: Pick<Model, "id" | "name" | "size" | "price" | "note"> & {
    cacheRead: number;
  },
): Model {
  const { cacheRead, ...rest } = model;
  return {
    ...rest,
    provider: "mistral",
    cache: {
      read: cacheRead,
      write: model.price.input,
      minTokens: 64,
      lifetimeMinutes: CAUTIOUS_LIFETIME_MINUTES,
      sourceUrl: MISTRAL_CACHING,
    },
    batch: { ...half(model.price), sourceUrl: MISTRAL_BATCH },
    sourceUrl: MISTRAL_PRICING,
    checkedOn: CHECKED_ON,
  };
}

const DEEPSEEK_PRICING = "https://api-docs.deepseek.com/quick_start/pricing";
const DEEPSEEK_CACHING = "https://api-docs.deepseek.com/guides/kv_cache";

function deepseek(
  model: Pick<Model, "id" | "name" | "size" | "price"> & {
    cacheRead: number;
  },
): Model {
  const { cacheRead, ...rest } = model;
  return {
    ...rest,
    provider: "deepseek",
    cache: {
      read: cacheRead,
      write: model.price.input,
      minTokens: CAUTIOUS_MIN_TOKENS,
      lifetimeMinutes: CAUTIOUS_LIFETIME_MINUTES,
      sourceUrl: DEEPSEEK_CACHING,
    },
    batch: {
      ...half(model.price),
      sourceUrl: DEEPSEEK_PRICING,
      note: "DeepSeek has no batch API. This is its off-peak price, which work that can wait up to 24 hours can use.",
    },
    sourceUrl: DEEPSEEK_PRICING,
    checkedOn: CHECKED_ON,
    note: "Peak price. Off-peak hours cost half as much.",
  };
}

const TOGETHER_PRICING = "https://docs.together.ai/docs/serverless/models";

function together(
  model: Pick<Model, "id" | "name" | "size" | "price"> & {
    cacheRead: number | null;
  },
): Model {
  const { cacheRead, ...rest } = model;
  return {
    ...rest,
    provider: "together",
    cache:
      cacheRead === null
        ? null
        : {
            read: cacheRead,
            write: model.price.input,
            minTokens: CAUTIOUS_MIN_TOKENS,
            lifetimeMinutes: CAUTIOUS_LIFETIME_MINUTES,
            sourceUrl: TOGETHER_PRICING,
          },
    // Together bills batch jobs for these models at the normal rate.
    batch: null,
    sourceUrl: TOGETHER_PRICING,
    checkedOn: CHECKED_ON,
  };
}

export const MODELS: readonly Model[] = [
  openai({
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    size: "flagship",
    price: { input: 8, output: 40 },
    cacheRead: 0.4,
    cacheWrite: 10,
  }),
  openai({
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    size: "mid-tier",
    price: { input: 2, output: 10 },
    cacheRead: 0.1,
    cacheWrite: 2.5,
  }),
  openai({
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    size: "mid-tier",
    price: { input: 1, output: 5 },
    cacheRead: 0.05,
    cacheWrite: 1.25,
  }),
  openai({
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    size: "smallest",
    price: { input: 0.1, output: 0.5 },
    cacheRead: 0.01,
    cacheWrite: 0.125,
  }),
  openai({
    id: "gpt-5.5",
    name: "GPT-5.5",
    size: "older",
    price: { input: 5, output: 30 },
    cacheRead: 0.5,
  }),
  openai({
    id: "gpt-5.4-mini",
    name: "GPT-5.4 mini",
    size: "older",
    price: { input: 0.75, output: 4.5 },
    cacheRead: 0.075,
  }),
  openai({
    id: "gpt-4.1",
    name: "GPT-4.1",
    size: "older",
    price: { input: 2, output: 8 },
    cacheRead: 0.5,
    shutsDownOn: "2027-01-14",
    note: "OpenAI shuts this model down on 14 January 2027 (https://developers.openai.com/api/docs/deprecations)",
  }),

  anthropic({
    id: "claude-fable-5.2",
    name: "Claude Fable 5.2",
    size: "flagship",
    price: { input: 8, output: 40 },
    cacheRead: 0.2,
    cacheWrite: 10,
    cacheMinTokens: 512,
  }),
  anthropic({
    id: "claude-opus-5.6",
    name: "Claude Opus 5.6",
    size: "mid-tier",
    price: { input: 4, output: 20 },
    cacheRead: 0.2,
    cacheWrite: 5,
    cacheMinTokens: 512,
  }),
  anthropic({
    id: "claude-sonnet-5.6",
    name: "Claude Sonnet 5.6",
    size: "mid-tier",
    price: { input: 2, output: 10 },
    cacheRead: 0.1,
    cacheWrite: 2.5,
    cacheMinTokens: 512,
  }),
  anthropic({
    id: "claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    size: "smallest",
    price: { input: 0.1, output: 0.5 },
    cacheRead: 0.01,
    cacheWrite: 0.125,
    cacheMinTokens: 512,
    note: "Price for prompts up to 100,000 tokens, which is the most the form accepts.",
  }),
  anthropic({
    id: "claude-opus-4.8",
    name: "Claude Opus 4.8",
    size: "older",
    price: { input: 5, output: 25 },
    cacheRead: 0.5,
    cacheWrite: 6.25,
    cacheMinTokens: 1024,
  }),
  anthropic({
    id: "claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    size: "older",
    price: { input: 3, output: 15 },
    cacheRead: 0.3,
    cacheWrite: 3.75,
    cacheMinTokens: 1024,
  }),
  anthropic({
    id: "claude-haiku-4.5",
    name: "Claude Haiku 4.5",
    size: "older",
    price: { input: 1, output: 5 },
    cacheRead: 0.1,
    cacheWrite: 1.25,
    cacheMinTokens: 4096,
  }),

  google({
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    size: "flagship",
    price: { input: 4, output: 20 },
    cacheRead: 0.2,
  }),
  google({
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    size: "mid-tier",
    price: { input: 3, output: 15 },
    cacheRead: 0.15,
  }),
  google({
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    size: "mid-tier",
    price: { input: 1.5, output: 7.5 },
    cacheRead: 0.075,
  }),
  google({
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    size: "smallest",
    price: { input: 0.3, output: 2.5 },
    cacheRead: 0.03,
  }),
  google({
    id: "gemini-3.1-pro",
    name: "Gemini 3.1 Pro (preview)",
    size: "older",
    price: { input: 2, output: 12 },
    cacheRead: 0.2,
    note: "Price for prompts up to 200,000 tokens.",
  }),

  mistral({
    id: "mistral-large-4",
    name: "Mistral Large 4",
    size: "flagship",
    price: { input: 0.7, output: 2.1 },
    cacheRead: 0.07,
  }),
  mistral({
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    size: "mid-tier",
    price: { input: 0.21, output: 0.6 },
    cacheRead: 0.025,
  }),
  mistral({
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    size: "smallest",
    price: { input: 0.105, output: 0.3 },
    cacheRead: 0.0125,
  }),

  deepseek({
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    size: "flagship",
    price: { input: 1.32, output: 3.96 },
    cacheRead: 0.044,
  }),
  deepseek({
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    size: "smallest",
    price: { input: 0.3, output: 1.2 },
    cacheRead: 0.006,
  }),

  together({
    id: "muse-spark-open",
    name: "Muse Spark Open",
    size: "flagship",
    price: { input: 1.25, output: 4.25 },
    cacheRead: 0.15,
  }),
  together({
    id: "muse-glimmer-30b",
    name: "Muse Glimmer 30B",
    size: "mid-tier",
    price: { input: 0.35, output: 1.5 },
    cacheRead: 0.04,
  }),
  together({
    id: "qwen3.5-9b",
    name: "Qwen3.5 9B",
    size: "smallest",
    price: { input: 0.17, output: 0.25 },
    cacheRead: null,
  }),
];

const modelsById = new Map(MODELS.map((model) => [model.id, model]));

export function getModel(id: string): Model {
  const model = modelsById.get(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}
