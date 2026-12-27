# Retro

## 1. The hardest bug

The cost engine sometimes missed the cheapest plan. A team running 1 million RAG requests a month on Gemini 4 Neon was told to stay at $15,000, although Claude Opus 5.6 with caching costs $9,170.

The clue was on the report itself. It listed Opus as a cheaper option, then said the difference was "too little to be worth a bigger change". A $5,830 difference isn't too little, so either the sentence or the plan was wrong.

The wording was innocent. The engine prices changes one at a time: first the model, then routing, caching and batch. It threw a plan away if any single step saved less than $1. Opus costs more than Neon at list price, so the first step looked like a loss and the plan was dropped before caching was counted.

Allowing steps that lose money would have fixed the total, but the report would have shown a negative saving for "cheaper model". Instead, when a new model only pays off because of its caching or batch prices, those now count as one step.

To check it, we compared the engine with a brute-force search over 17,496 workloads. Its plan was always within about $1 a month of the cheapest. The Neon case is now a test.

## 2. A decision we reversed

At first, work marked "must stay frontier" was never moved to another model. The reason was that the user had said quality matters most.

On Day 2 that changed. The brief asks for the cheapest model whose tier meets the requirement, and several frontier models cost very different amounts. Refusing to compare them would hide the largest honest saving from the people with the largest bills. "Must stay frontier" describes the quality someone needs, not the company they buy it from.

We kept one part of the first rule. This work is never routed to a small model, not even for requests that look easy, because the user has told us a mistake is expensive.

The change is easy to see in the example on the home page. Its chat workload must stay frontier and moves from GPT-6.3 Astra to Claude Sonnet 5.6. The report says it is an estimate and tells people to try the new model on a small share of traffic first.

The risk is that a benchmark tier can't promise the same quality on someone's own prompts. That is why the report shows the trade-off for each model.

## 3. How the intake prompt evolved

The input that broke our first version was "A nightly job that tags 200k tickets". It is part of the example we show in the box.

The first prompt read it as 200,000 a day, and code turned that into about 6 million a month. But the sentence can also mean 200,000 tickets a month, handled at night. The bill differs by 30 times, and the form showed the number as if the visitor had said it. An independent check of the prompt and code found this on Day 2, before any visitor could use it.

We didn't ask the model to pick the right meaning, because the text doesn't say. Instead, code now marks every volume that wasn't given per month as "Guessed", so the visitor checks it.

The same check led to three changes in the wording. Percentages must be whole numbers, "such as 70 and not 0.7". The model must not convert between periods. It should return no period when none is given.

Later we wrote model names as "Name (Provider)", because the first list repeated some names, as in "Mistral Mistral".

These changes came from reading the prompt and testing the code with prepared answers. The live model was only connected on the last day. It got three of four test descriptions right. In the fourth it guessed that 70% of the input repeats, with nothing in the text to suggest it, and that is not fixed yet.

## 4. How we used AI coding tools

**Which, and for what.** Claude Code wrote most of the code, the tests and the first drafts of the documents. I set the priorities, made the product decisions, such as the name and the frontier rule, and approved every merge. Every commit names Claude as co-author. Separate Claude agents checked the prices, the code and the finished project against the brief.

**What we didn't trust it with.** The AI never calculates a saving, in the app or in our checks: the numbers come from tested code and were compared with hand-worked examples. It didn't choose prices from memory. Each one was read from the provider's own page. It also wasn't allowed to invent customer conversations or my hours. Claude drafted this retro, the daily notes and the self-ratings from the project's history, and I checked them.

**One time it was wrong.** The first cost engine chose the model with the lowest list price. In some cases caching made the user's current model cheaper, so the advice cost more than doing nothing. A separate check caught it on Day 2. The engine now compares the final cost of finished plans.

## 5. Self-rating

- **Discipline, 5/10:** I committed on all six days but left the accounts and conversations to the last one.
- **Code quality, 8/10:** The code is typed and well tested, but the live services were connected late.
- **Design sense, 7/10:** It is clear and accessible on a phone, but plain.
- **Problem-solving, 7/10:** We found and fixed the engine's biggest mistake, but only in a full review on Day 5.
- **Product thinking, 6/10:** It says so when there is little to save, but real users shaped it too little.
