# Pricing sources

Every price the cost engine uses, in US dollars, with its official source and the date it was read.
This file is generated from `src/lib/catalog/models.ts` by `npm run docs:sources`.

## OpenAI

- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching, GPT-6.3 Astra: write $10.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch, GPT-6.3 Astra: input $4.00 / output $20.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching, GPT-6.2 Sol: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch, GPT-6.2 Sol: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching, GPT-6.1 Terra: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch, GPT-6.1 Terra: input $0.50 / output $2.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching, GPT-6 Luna: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch, GPT-6 Luna: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-5.5: input $5.00 / output $30.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- Prompt caching, GPT-5.5: write $5.00 / read $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- Batch, GPT-5.5: input $2.50 / output $15.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- GPT-5.4 mini: input $0.75 / output $4.50 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- Prompt caching, GPT-5.4 mini: write $0.75 / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- Batch, GPT-5.4 mini: input $0.375 / output $2.25 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- GPT-4.1: input $2.00 / output $8.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23. OpenAI shuts this model down on 14 January 2027 (https://developers.openai.com/api/docs/deprecations)
- Prompt caching, GPT-4.1: write $2.00 / read $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23
- Batch, GPT-4.1: input $1.00 / output $4.00 per 1M tokens — https://developers.openai.com/api/docs/pricing.md — checked 2026-12-23

Caching rules: https://developers.openai.com/api/docs/guides/prompt-caching

## Anthropic

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Fable 5.2: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Fable 5.2: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Opus 5.6: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Opus 5.6: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Opus 5.6: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Sonnet 5.6: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Sonnet 5.6: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Sonnet 5.6: input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23. Price for prompts up to 100,000 tokens, which is the most the form accepts.
- Prompt caching, Claude Haiku 5.5: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Haiku 5.5: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Opus 4.8: input $5.00 / output $25.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Opus 4.8: write $6.25 / read $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Opus 4.8: input $2.50 / output $12.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Sonnet 4.6: input $3.00 / output $15.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Sonnet 4.6: write $3.75 / read $0.30 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Sonnet 4.6: input $1.50 / output $7.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Haiku 4.5: input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching, Claude Haiku 4.5: write $1.25 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch, Claude Haiku 4.5: input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

Caching rules: https://platform.claude.com/docs/en/build-with-claude/prompt-caching

## Google

- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Prompt caching, Gemini 4 Carbon: write $4.00 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch, Gemini 4 Carbon: input $2.00 / output $10.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 4 Neon: input $3.00 / output $15.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Prompt caching, Gemini 4 Neon: write $3.00 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch, Gemini 4 Neon: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Prompt caching, Gemini 4 Hydrogen: write $1.50 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch, Gemini 4 Hydrogen: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Prompt caching, Gemini 3.5 Flash-Lite: write $0.30 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch, Gemini 3.5 Flash-Lite: input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 3.1 Pro (preview): input $2.00 / output $12.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23. Price for prompts up to 200,000 tokens.
- Prompt caching, Gemini 3.1 Pro (preview): write $2.00 / read $0.20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch, Gemini 3.1 Pro (preview): input $1.00 / output $6.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23

Caching rules: https://aistudio.google.com/docs/caching

Google publishes a 4,096-token minimum for Gemini 4 and 3.1 Pro. We assume the same for Gemini 3.5 Flash-Lite.

## Mistral

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Prompt caching, Mistral Large 4: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Batch, Mistral Large 4: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/studio-api/batch-processing — checked 2026-12-23
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Prompt caching, Mistral 5 Flash: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Batch, Mistral 5 Flash: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/studio-api/batch-processing — checked 2026-12-23
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Prompt caching, Mistral 5 Nano: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-23
- Batch, Mistral 5 Nano: input $0.0525 / output $0.15 per 1M tokens — https://docs.mistral.ai/studio-api/batch-processing — checked 2026-12-23

Caching rules: https://docs.mistral.ai/studio/conversations/advanced/prompt-caching

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23. Peak price. Off-peak hours cost half as much.
- Prompt caching, DeepSeek V4 Pro: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- Batch, DeepSeek V4 Pro: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23. Peak price. Off-peak hours cost half as much.
- Prompt caching, DeepSeek V4.1 Flash: write $0.30 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- Batch, DeepSeek V4.1 Flash: input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23

Caching rules: https://api-docs.deepseek.com/guides/kv_cache

DeepSeek has no batch API. This is its off-peak price, which work that can wait up to 24 hours can use.

## Together AI

- Muse Spark Open: input $1.25 / output $4.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Prompt caching, Muse Spark Open: write $1.25 / read $0.15 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Batch, Muse Spark Open: no discount — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23
- Muse Glimmer 30B: input $0.35 / output $1.50 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Prompt caching, Muse Glimmer 30B: write $0.35 / read $0.04 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Batch, Muse Glimmer 30B: no discount — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Prompt caching, Qwen3.5 9B: no cached price published — https://docs.together.ai/docs/serverless/models — checked 2026-12-23
- Batch, Qwen3.5 9B: no discount — https://docs.together.ai/docs/inference/batch/overview — checked 2026-12-23

Caching rules: https://docs.together.ai/docs/serverless/models

## Assumptions

- Prices are standard pay-as-you-go rates. Taxes, regional surcharges and negotiated discounts are left out.
- Prompts are at most 100,000 tokens, so higher long-prompt prices never apply.
- "Write" is what a cache miss costs. Where a provider charges nothing extra to store a prefix, it equals the input price.
- Where a provider gives no exact minimum prefix length or no guaranteed cache lifetime, we assume 1,024 tokens and 5 minutes. Both make savings smaller, not larger.
- Together AI's batch page lists the models with a batch discount. The three models here aren't on it, so they get none.
- DeepSeek is priced at its peak rate, so its real cost can be lower.
- DeepSeek sells two current models, so it has no mid-tier entry.
- Google will charge 1.25x input to store cached prefixes on Gemini 4 models from 12 January 2027. That is not included yet.
