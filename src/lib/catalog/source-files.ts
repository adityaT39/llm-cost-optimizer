import { EASY_REQUEST_SHARE, ROUTING_SOURCE_URL } from "../engine/assumptions";
import { MODELS } from "./models";
import {
  ARENA_URL,
  METHODOLOGY_URL,
  SCORES,
  ARENA_CHECKED_ON,
  SCORES_CHECKED_ON,
  type Scores,
} from "./scores";
import {
  CURRENT_MODELS,
  CUTOFFS,
  getTier,
  MIN_INDEX,
  TASKS,
  type TaskType,
} from "./tiers";
import { type Model, type ProviderId, PROVIDERS } from "./types";

/**
 * Writes PRICING_SOURCES.md and MODEL_TIERS.md from the data the engine uses, so
 * the files can't drift from the code. `npm run docs:sources` updates them, and
 * a test fails if they are out of date.
 */

const dollars = (price: number) =>
  `$${price.toFixed(Math.max(2, `${price}`.split(".")[1]?.length ?? 0))}`;

const table = (rows: string[][]) => {
  const [header, ...body] = rows;
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [line(header), line(header.map(() => "---")), ...body.map(line)].join(
    "\n",
  );
};

function priceLines(model: Model): string[] {
  const { name, price, cache, batch, checkedOn, note } = model;
  const line = (label: string, prices: string, url: string, extra?: string) =>
    `- ${label}: ${prices} per 1M tokens — ${url} — checked ${checkedOn}${extra ? `. ${extra}` : ""}`;

  return [
    line(
      name,
      `input ${dollars(price.input)} / output ${dollars(price.output)}`,
      model.sourceUrl,
      note,
    ),
    cache
      ? line(
          `Prompt caching, ${name}`,
          `write ${dollars(cache.write)} / read ${dollars(cache.read)}`,
          model.sourceUrl,
        )
      : `- Prompt caching, ${name}: no cached price published — ${model.sourceUrl} — checked ${checkedOn}`,
    batch
      ? line(
          `Batch, ${name}`,
          `input ${dollars(batch.input)} / output ${dollars(batch.output)}`,
          batch.sourceUrl,
        )
      : `- Batch, ${name}: no discount — https://docs.together.ai/docs/inference/batch/overview — checked ${checkedOn}`,
  ];
}

function providerSection(provider: ProviderId): string {
  const models = MODELS.filter((model) => model.provider === provider);
  const cache = models.find((model) => model.cache)?.cache;
  const notes = [cache?.note, models[0].batch?.note].filter(Boolean);
  return [
    `## ${PROVIDERS[provider]}`,
    models.flatMap(priceLines).join("\n"),
    cache && `Caching rules: ${cache.sourceUrl}`,
    ...notes,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function renderPricingSources(): string {
  const providers = Object.keys(PROVIDERS) as ProviderId[];
  return `# Pricing sources

Every price the cost engine uses, in US dollars, with its official source and the date it was read.
This file is generated from \`src/lib/catalog/models.ts\` by \`npm run docs:sources\`.

${providers.map(providerSection).join("\n\n")}

## Assumptions

- Prices are standard pay-as-you-go rates. Taxes, regional surcharges and negotiated discounts are left out.
- Prompts are at most 100,000 tokens, so higher long-prompt prices never apply.
- "Write" is what a cache miss costs. Where a provider charges nothing extra to store a prefix, it equals the input price.
- Where a provider gives no exact minimum prefix length or no guaranteed cache lifetime, we assume 1,024 tokens and 5 minutes. Both make savings smaller, not larger.
- Together AI's batch page lists the models with a batch discount. The three models here aren't on it, so they get none.
- DeepSeek is priced at its peak rate, so its real cost can be lower.
- DeepSeek sells two current models, so it has no mid-tier entry.
- Google will charge 1.25x input to store cached prefixes on Gemini 4 models from 12 January 2027. That is not included yet.
`;
}

const {
  chat,
  documentWork: docs,
  terminalBench4: terminal,
  ragNonHallucination: rag,
  automationBench: automation,
} = CUTOFFS;
const basicOnDocuments = `Basic: ${docs.basic}% on GDP.pdf or ${CUTOFFS.longContext.basic}% on AA-LCR.`;

const taskEvidence: Record<TaskType, string> = {
  chat: `Frontier: Arena text score of ${chat.arenaText.frontier} or an Intelligence Index of ${chat.intelligenceIndex.frontier}. Strong: ${chat.arenaText.strong} or ${chat.intelligenceIndex.strong}. Otherwise basic.`,
  extraction: `GDP.pdf. Frontier: ${docs.frontier}%. Strong: ${docs.strong}%. Basic: ${docs.basic}%, or no published score.`,
  summarisation: `GDP.pdf at ${docs.frontier}% for frontier or ${docs.strong}% for strong, and at least ${CUTOFFS.summaryNonHallucination}% non-hallucination for both. ${basicOnDocuments}`,
  coding: `Terminal-Bench 4.1. Frontier: ${terminal.frontier}%. Strong: ${terminal.strong}%. Basic: ${terminal.basic}%, or ${CUTOFFS.terminalBench2.basic}% on Terminal-Bench 2.1.`,
  rag: `Frontier: ${rag.frontier}% non-hallucination and ${docs.frontier}% on GDP.pdf. Strong: ${rag.strong}% and ${docs.strong}%. ${basicOnDocuments}`,
  agentic: `AutomationBench-AA. Frontier: ${automation.frontier}%. Strong: ${automation.strong}%. Basic: ${automation.basic}%.`,
};

const scoreColumns: [keyof Scores, string][] = [
  ["intelligenceIndex", "Intelligence Index"],
  ["arenaText", "Arena text"],
  ["documentWork", "GDP.pdf %"],
  ["longContext", "AA-LCR %"],
  ["nonHallucination", "Non-hallucination %"],
  ["terminalBench4", "Terminal-Bench 4.1 %"],
  ["terminalBench2", "Terminal-Bench 2.1 %"],
  ["automationBench", "AutomationBench %"],
];

const routingShares = (Object.keys(TASKS) as TaskType[])
  .map((task) => `${TASKS[task]} ${EASY_REQUEST_SHARE[task] * 100}%`)
  .join(", ");

export function renderModelTiers(): string {
  const tasks = Object.keys(TASKS) as TaskType[];
  return `# Model tiers

Each model gets a tier for each task type: frontier, strong, basic or unfit. The tier comes from a rule applied to published scores, not from opinion.
This file is generated from \`src/lib/catalog/scores.ts\` and \`tiers.ts\` by \`npm run docs:sources\`.

## How the tiers are used

| The user says | Lowest tier recommended |
| --- | --- |
| Must stay frontier | Frontier |
| Good enough is fine | Strong |
| Cheapest that works | Basic |

## Rules

${table([["Task", "Rule"], ...tasks.map((task) => [TASKS[task], taskEvidence[task]])])}

A model also needs an Intelligence Index of ${MIN_INDEX.frontier} to be frontier and ${MIN_INDEX.strong} to be strong. This stops one unusually good benchmark from lifting a small model. Without a published index, a model can't rise above basic.

## Tiers

${table([
  ["Model", ...tasks.map((task) => TASKS[task])],
  ...CURRENT_MODELS.map((model) => [
    model.name,
    ...tasks.map((task) => getTier(model.id, task) ?? ""),
  ]),
])}

## Evidence

Scores were read on ${SCORES_CHECKED_ON}. Each model name links to the Artificial Analysis page that holds its scores. Arena scores were read on ${ARENA_CHECKED_ON} from the [Arena text leaderboard](${ARENA_URL}). DeepSeek V4 Pro's comes from the "On the frontier" table on the same site. The benchmarks are described in the [Artificial Analysis methodology](${METHODOLOGY_URL}). A dash means no score was published.

${table([
  ["Model", ...scoreColumns.map(([, label]) => label)],
  ...CURRENT_MODELS.map((model) => {
    const scores = SCORES[model.id];
    return [
      `[${model.name}](${scores.url})`,
      ...scoreColumns.map(([key]) => `${scores[key] ?? "—"}`),
    ];
  }),
])}

## Where we used judgment

- **The cutoffs are ours.** We set them after reading the scores, at points where the models separate. GPT-6.2 Sol passes the coding cutoff by 0.1 points, and Claude Sonnet 5.6 misses the extraction one by 0.8.
- **Some benchmarks are stand-ins.** No public benchmark covers classification, extraction, summarisation or RAG for all of these models. GDP.pdf tests harder document work, so it may understate small models on simple labelling.
- **Non-hallucination is also a stand-in for RAG.** It asks questions without giving the model documents to read.
- **Most scores use high reasoning settings.** Results at default settings are often lower, and high settings use more output tokens. The Qwen3.5 9B scores are for its reasoning variant.
- **Missing scores count against a model.** Gemini 3.5 Flash-Lite, DeepSeek V4 Pro, Muse Spark Open and Qwen3.5 9B have no published index, so they stay at basic or below.
- **Mistral Large 4 ranks below the smaller Mistral 5 models.** It is an older generation, and its scores are lower.
- **The share of easy requests is an estimate.** Routing sends that share to a basic model. [RouteLLM](${ROUTING_SOURCE_URL}) kept 95% of GPT-4's quality while sending 86% of MT Bench chats and 46% of MMLU questions to a smaller model. Our shares are lower than its chat result and drop where mistakes cost more: ${routingShares}.
- **Older models have no tier.** They can be chosen as the current model but are never recommended.

A tier says a switch is worth testing. It doesn't replace testing the new model on your own prompts.
`;
}
