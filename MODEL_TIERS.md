# Model tiers

Each model gets a tier for each task type: frontier, strong, basic or unfit. The tier comes from a rule applied to published scores, not from opinion.
This file is generated from `src/lib/catalog/scores.ts` and `tiers.ts` by `npm run docs:sources`.

## How the tiers are used

| The user says | Lowest tier recommended |
| --- | --- |
| Must stay frontier | Frontier |
| Good enough is fine | Strong |
| Cheapest that works | Basic |

## Rules

| Task | Rule |
| --- | --- |
| Chat | Frontier: Arena text score of 1500 or an Intelligence Index of 55. Strong: 1450 or 30. Otherwise basic. |
| Classification or extraction | GDP.pdf. Frontier: 40%. Strong: 35%. Basic: 15%, or no published score. |
| Summarisation | GDP.pdf at 40% for frontier or 35% for strong, and at least 30% non-hallucination for both. Basic: 15% on GDP.pdf or 65% on AA-LCR. |
| Code generation | Terminal-Bench 4.1. Frontier: 60%. Strong: 30%. Basic: 5%, or 40% on Terminal-Bench 2.1. |
| RAG or Q&A | Frontier: 60% non-hallucination and 40% on GDP.pdf. Strong: 30% and 35%. Basic: 15% on GDP.pdf or 65% on AA-LCR. |
| Agentic or multi-step | AutomationBench-AA. Frontier: 80%. Strong: 50%. Basic: 25%. |

A model also needs an Intelligence Index of 50 to be frontier and 30 to be strong. This stops one unusually good benchmark from lifting a small model. Without a published index, a model can't rise above basic.

## Tiers

| Model | Chat | Classification or extraction | Summarisation | Code generation | RAG or Q&A | Agentic or multi-step |
| --- | --- | --- | --- | --- | --- | --- |
| GPT-6.3 Astra | frontier | frontier | frontier | frontier | strong | frontier |
| GPT-6.2 Sol | strong | frontier | frontier | frontier | strong | strong |
| GPT-6.1 Terra | strong | strong | strong | strong | strong | strong |
| GPT-6 Luna | basic | basic | basic | basic | basic | basic |
| Claude Fable 5.2 | frontier | frontier | frontier | frontier | strong | frontier |
| Claude Opus 5.6 | frontier | frontier | frontier | frontier | frontier | frontier |
| Claude Sonnet 5.6 | frontier | strong | strong | frontier | strong | frontier |
| Claude Haiku 5.5 | strong | strong | strong | strong | strong | basic |
| Gemini 4 Carbon | frontier | frontier | frontier | frontier | frontier | strong |
| Gemini 4 Neon | frontier | frontier | frontier | frontier | frontier | frontier |
| Gemini 4 Hydrogen | strong | strong | strong | strong | strong | frontier |
| Gemini 3.5 Flash-Lite | basic | basic | basic | basic | basic | basic |
| Mistral Large 4 | basic | basic | basic | basic | basic | basic |
| Mistral 5 Flash | strong | strong | strong | strong | strong | strong |
| Mistral 5 Nano | strong | strong | strong | strong | strong | strong |
| DeepSeek V4 Pro | basic | basic | basic | basic | basic | basic |
| DeepSeek V4.1 Flash | strong | strong | strong | strong | strong | strong |
| Muse Spark Open | basic | basic | basic | basic | basic | basic |
| Muse Glimmer 30B | basic | basic | basic | basic | basic | unfit |
| Qwen3.5 9B | basic | basic | basic | unfit | basic | unfit |

## Evidence

Scores were read on 2026-12-26. Each model name links to the Artificial Analysis page that holds its scores. Arena scores were read on 2026-12-23 from the [Arena text leaderboard](https://arena.ai/leaderboard/text). DeepSeek V4 Pro's comes from the "On the frontier" table on the same site. The benchmarks are described in the [Artificial Analysis methodology](https://artificialanalysis.ai/methodology/intelligence-benchmarking). A dash means no score was published.

| Model | Intelligence Index | Arena text | GDP.pdf % | AA-LCR % | Non-hallucination % | Terminal-Bench 4.1 % | Terminal-Bench 2.1 % | AutomationBench % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [GPT-6.3 Astra](https://artificialanalysis.ai/models/gpt-6-3-astra) | 61 | 1552 | 47.6 | — | 36 | 66.2 | — | 82.4 |
| [GPT-6.2 Sol](https://artificialanalysis.ai/models/gpt-6-2-sol) | 54 | — | 44.8 | — | 44.57 | 60.1 | — | 68.9 |
| [GPT-6.1 Terra](https://artificialanalysis.ai/models/gpt-6-1-terra) | 47 | — | 42.6 | 82.7 | 65.5 | 56.6 | — | 64 |
| [GPT-6 Luna](https://artificialanalysis.ai/models/gpt-6-luna) | 24 | — | 39.4 | 83.3 | 20.65 | 12.6 | — | 45.9 |
| [Claude Fable 5.2](https://artificialanalysis.ai/models/claude-fable-5-2) | 62 | 1506 | 43.6 | 83.3 | 40.73 | 62.1 | — | 81.3 |
| [Claude Opus 5.6](https://artificialanalysis.ai/models/claude-opus-5-6) | 65 | — | 42 | — | 69.05 | 73.7 | — | 91.8 |
| [Claude Sonnet 5.6](https://artificialanalysis.ai/models/claude-sonnet-5-6) | 59 | — | 39.2 | — | 65.38 | 62.6 | — | 83.4 |
| [Claude Haiku 5.5](https://artificialanalysis.ai/models/claude-haiku-5-5) | 34 | — | 35.8 | 82.7 | 65.77 | 34.3 | — | 45.9 |
| [Gemini 4 Carbon](https://artificialanalysis.ai/models/gemini-4-carbon) | 55 | 1528 | 41.2 | — | 88.58 | 66.7 | — | 77.5 |
| [Gemini 4 Neon](https://artificialanalysis.ai/models/gemini-4-neon) | 59 | 1514 | 41 | — | 85.58 | 65.2 | — | 89.3 |
| [Gemini 4 Hydrogen](https://artificialanalysis.ai/models/gemini-4-hydrogen) | 51 | — | 38 | — | 91.52 | 56.1 | — | 85.4 |
| [Gemini 3.5 Flash-Lite](https://artificialanalysis.ai/models/gemini-3-5-flash-lite) | — | — | — | 76 | 73.29 | 1 | 53.6 | 34.1 |
| [Mistral Large 4](https://artificialanalysis.ai/models/mistral-large-4) | 24 | — | 32.2 | — | 71.8 | 24.7 | — | 58.8 |
| [Mistral 5 Flash](https://artificialanalysis.ai/models/mistral-5-0-flash) | 37 | — | 47.8 | — | 54.9 | 44.4 | — | 79.3 |
| [Mistral 5 Nano](https://artificialanalysis.ai/models/mistral-5-0-nano) | 34 | — | 45.6 | — | 82.37 | 33.8 | — | 75.2 |
| [DeepSeek V4 Pro](https://artificialanalysis.ai/models/deepseek-v4-pro) | — | 1459 | — | 80.3 | 5.9 | 14.1 | 78.7 | 52.7 |
| [DeepSeek V4.1 Flash](https://artificialanalysis.ai/models/deepseek-v4-1-flash) | 40 | — | 38.8 | — | 35.82 | 55.6 | — | 75.8 |
| [Muse Spark Open](https://artificialanalysis.ai/models/muse-spark-open) | — | — | 29.2 | 78.3 | 72 | 8.1 | 76.4 | 41.3 |
| [Muse Glimmer 30B](https://artificialanalysis.ai/models/muse-glimmer) | 6 | — | 18.8 | 83.3 | 16.43 | 0.5 | 51.7 | 7.1 |
| [Qwen3.5 9B](https://artificialanalysis.ai/models/qwen3-5-9b) | — | — | — | 70 | — | 0.5 | 29.2 | — |

## Where we used judgment

- **The cutoffs are ours.** We set them after reading the scores, at points where the models separate. GPT-6.2 Sol passes the coding cutoff by 0.1 points, and Claude Sonnet 5.6 misses the extraction one by 0.8.
- **Some benchmarks are stand-ins.** No public benchmark covers classification, extraction, summarisation or RAG for all of these models. GDP.pdf tests harder document work, so it may understate small models on simple labelling.
- **Non-hallucination is also a stand-in for RAG.** It asks questions without giving the model documents to read.
- **Most scores use high reasoning settings.** Results at default settings are often lower, and high settings use more output tokens. The Qwen3.5 9B scores are for its reasoning variant.
- **Missing scores count against a model.** Gemini 3.5 Flash-Lite, DeepSeek V4 Pro, Muse Spark Open and Qwen3.5 9B have no published index, so they stay at basic or below.
- **Mistral Large 4 ranks below the smaller Mistral 5 models.** It is an older generation, and its scores are lower.
- **The share of easy requests is an estimate.** Routing sends that share to a basic model. [RouteLLM](https://lmsys.org/blog/2024-07-01-routellm/) kept 95% of GPT-4's quality while sending 86% of MT Bench chats and 46% of MMLU questions to a smaller model. Our shares are lower than its chat result and drop where mistakes cost more: Chat 50%, Classification or extraction 50%, Summarisation 40%, Code generation 30%, RAG or Q&A 40%, Agentic or multi-step 20%.
- **Older models have no tier.** They can be chosen as the current model but are never recommended.

A tier says a switch is worth testing. It doesn't replace testing the new model on your own prompts.
