# Architecture

Overtoken is one Next.js app on Vercel with a Postgres database. The savings are
worked out by ordinary code. An LLM is used only to turn a visitor's description
into form answers.

## System diagram

```mermaid
flowchart TB
  subgraph browser["Visitor's browser"]
    form["Description box and form"]
    storage[("localStorage")]
    engine["Cost engine"]
    results["Results page"]
    form --> storage --> engine --> results
  end

  subgraph vercel["Next.js on Vercel"]
    intake["POST /api/intake"]
    save["POST /api/leads<br>POST /api/reports"]
    shared["/r/&lt;id&gt; and its preview image"]
  end

  catalog["Prices and tiers<br>src/lib/catalog"]
  db[("Neon Postgres<br>reports, leads, usage counters")]
  gemini["Gemini<br>3.5 Flash-Lite"]
  resend["Resend<br>email"]

  form -- "description" --> intake
  intake -- "checked form lines" --> form
  intake -- "count the call" --> db
  intake --> gemini
  catalog --> engine
  results -- "workload, contact details" --> save
  save --> db
  save --> resend
  db -- "workload only" --> shared
  catalog --> shared
```

`/r/<id>` and `/api/leads` run the same cost engine on the server.

## From a description to a report

1. **Describe.** The visitor types up to 1,000 characters. The browser sends them
   to `POST /api/intake`. Visitors can skip this step and fill in the form.
2. **Check and count.** The server checks the length, then counts the call against
   the visitor's hourly limit and the site's daily cap. Nothing reaches the AI
   if either is used up or can't be read.
3. **Extract.** Gemini must answer in a set JSON schema: model, volume, token
   counts, task, quality, repeated input and work that can wait. It may estimate,
   such as tokens from a number of words, and lists what the text stated. It never
   sees a price and is never asked for a saving.
4. **Validate.** Zod checks the answer again (`src/lib/intake/output-schema.ts`).
   If it breaks the schema, the visitor is pointed to the form.
5. **Complete.** Code turns volumes into monthly ones and fills gaps with typical
   values. Every value the text didn't state is marked as a guess.
6. **Review.** The lines appear in the form. The visitor corrects them and submits.
   The form is kept in the browser's `localStorage`.
7. **Calculate.** The cost engine (`src/lib/engine`) runs in the browser. For each
   line it prices every allowed mix of model, routing, caching and batch, and picks
   the cheapest. It skips changes that save less than $1 a month, and when costs
   are within $1 it picks the plan that changes least. It then applies
   the changes one at a time, in a fixed order, so no saving is counted twice. If a new
   model only pays off because of its caching or batch prices, they count as one change.
8. **Save or share, if the visitor wants to.** The server checks the workload and
   stores it under a random ID. It stores the inputs, not the results, so
   `/r/<id>` calculates the report when it is opened. A price update can therefore
   change an old report.

Contact details go to the `leads` table. The shared page reads only `reports`,
which has no contact columns, so it can't show them.

## Why this stack

| Choice                      | Why                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js and TypeScript      | Pages, API and preview images live in one project. The same typed engine runs in the browser and on the server.                            |
| Prices in code, not a table | Each price change is reviewed and tested like code. `PRICING_SOURCES.md` is generated from the same data, and a test fails if they differ. |
| Postgres on Neon            | One database holds reports, leads and limits. A single SQL statement counts a use, so simultaneous requests can't slip past a limit.       |
| `pg` with plain SQL         | There are three small tables. An ORM would add more than it saves.                                                                         |
| Gemini 3.5 Flash-Lite       | Extraction is an easy task, so a small, cheap model with JSON schema output is enough.                                                     |
| Resend                      | It takes one HTTP call, so there is no extra package.                                                                                      |
| Vercel                      | It deploys each push to `main` and gives each pull request its own preview.                                                                |

## Keeping LLM cost and latency bounded

**Cost**

- The LLM is called once per description and never retried automatically.
- Input stops at 1,000 characters and output at 2,000 tokens.
- One visitor gets 10 calls an hour, and the whole site gets 80 a day.
- 80 of the largest possible calls cost less than $1. `src/lib/limits/limits.test.ts` checks this against the $5 daily budget.
- Calls are counted before they are made. If the count can't be read, the AI isn't called.

**Latency**

- The server gives up on Gemini after 10 seconds, and the browser gives up after 15.
- Thinking is set to minimal and the output is short.
- Reports never wait for an LLM, because the engine is ordinary code.
- When the AI is slow, busy, capped or off, the form still works.

## At 10,000 reports a day

10,000 a day is about 7 a minute, and perhaps 70 at a busy moment. The
calculations run in each visitor's browser, so the first things to give way are
the services around them.

These figures assume every visitor uses the AI and asks for an email, which is the
worst case. Prices and limits were checked in December 2026.

| What gives way first | Now                                                                 | At 10,000 a day                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AI calls             | Google shows each project's free limits [only in AI Studio][gemini] | About 17.5 million tokens a day, and over 100,000 in a busy minute. Move to a paid tier, or add a second provider behind `askGemini`.                                      |
| AI spend             | 80 calls a day                                                      | About $14 a day at a typical size, and $75 if every call were as large as possible. Replace the call cap with a budget in dollars, counted from the tokens Gemini reports. |
| Email                | [100 a day on Resend's free plan][resend]                           | 300,000 a month, from about $215 a month. Send from a queue with retries, so a slow email never delays the visitor.                                                        |
| Database             | [1 GB on Neon's free plan][neon]                                    | About 10 MB a day at 1 KB a report, so 1 GB lasts about three months. Move to a paid plan, use its connection pooler and delete old reports on a schedule.                 |
| Hosting              | [1 million CDN requests a month on Vercel Hobby][vercel]            | 300,000 visits a month, each loading several files, passes that. Move to a paid plan.                                                                                      |

I would also change three things in the code:

- **Cache shared pages.** One popular link should not read the database on every
  visit. A saved workload never changes, so the page only needs rebuilding when
  prices do.
- **Clean up on a schedule.** Expired counters are now deleted each time a limit is
  checked. A scheduled job would take that work out of the visitor's request.
- **Watch and alert.** Logs already carry a request ID and an outcome. At this size
  someone should be told when AI failures, email failures or spend jump.

The engine, the form and the prices in code would stay as they are.

[gemini]: https://ai.google.dev/gemini-api/docs/rate-limits
[resend]: https://resend.com/pricing
[neon]: https://neon.com/faqs/free-plan-limits-and-quotas
[vercel]: https://vercel.com/docs/plans/hobby
