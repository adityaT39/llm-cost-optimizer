# Overtoken

Overtoken is a free web app that shows teams what they spend on LLM APIs and how to
cut it. It is for engineers and founders whose API bill keeps growing and who have no
time to compare models. This is a take-home project, and Meterline, the company
behind the tool, is fictional.

**Try it:** https://llm-cost-optimizer-eight-ochre.vercel.app

**Watch it:** [demo video](docs/demo.mp4), 106 seconds with captions and no sound. It
shows the form, the report and a public link.

| Describe what you run                                                                            | See what you could save                                                                        |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| ![The home page, with a box for describing a workload above the form](docs/screenshots/form.png) | ![A report showing yearly savings and the spend before and after](docs/screenshots/report.png) |

| See where the savings come from                                                                   | Share the report                                                                                                      |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| ![A chart of savings by change, above the plan for each workload](docs/screenshots/breakdown.png) | ![The image that appears when a report link is shared, showing the yearly savings](docs/screenshots/link-preview.png) |

## Quick start

You need [Node.js](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/adityaT39/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
npm run dev
```

Open http://localhost:3000. The calculator works without any keys.

### Environment variables

Each one turns on more of the app. Locally, copy `.env.example` to `.env.local` and
fill it in.

| Variable         | What it turns on                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`   | Saved reports, public links and contact forms. Any Postgres works; we use [Neon](https://neon.com) |
| `GEMINI_API_KEY` | The plain-English description box. It also needs `DATABASE_URL`, which counts its daily limit      |
| `RESEND_API_KEY` | The report email. Without it, visitors get the link on screen                                      |
| `EMAIL_FROM`     | The sender's address, on a domain verified in Resend                                               |

After setting `DATABASE_URL`, create the tables:

```bash
DATABASE_URL=postgres://... npm run db:migrate
```

**Email without a domain:** Resend then delivers only to the owner of its account. The
live site has no domain, so everyone else sees the report link on screen instead, with
a message that says why.

### Deploy

1. Fork this repository and import it in [Vercel](https://vercel.com/new).
2. Add the environment variables under Settings, then Environment Variables.
3. Deploy again. Each production build creates or updates the tables first.
4. Open `/api/health`. It should say `"database":"ok"`.

## How it works

You describe your workloads, check the numbers, and get a report. An LLM only fills in
the form. Ordinary code does all the math, from prices that link to their official
pages. [ARCHITECTURE.md](ARCHITECTURE.md) has the diagram and the details.

## Decisions

1. **The AI fills in the form but never touches a cost.** Asking it for savings directly
   would have been less code. But the same input could give different answers, and nobody
   could check them. The price is a review step before the report.
2. **We compare finished plans, not single changes.** The cheapest model at list price can
   lose once caching and batch prices are counted. So the engine prices every allowed
   combination and picks the best, then applies its changes in a fixed order so no saving is
   counted twice. That is harder to explain than adding up four separate savings, but those
   would overlap. It also means routing rarely appears in a plan: at today's prices the
   cheapest strong model costs about as much as the cheapest basic one, so sending
   everything to it is simpler. The chart shows what routing would save on its own.
3. **Quality comes from public benchmarks, not our opinion.** Every model has a tier for each
   task, with a source. Benchmarks can't see your prompts, so some advice will be wrong for
   some teams, and every report says to test first. Letting users run their own prompts
   would be better, but costs money on every visit.
4. **The AI stops when we can't count its calls.** The daily limit lives in Postgres. If the
   database is down, the description box turns off too, even though Gemini may be fine. We'd
   rather lose a convenience than risk an unlimited bill. The form keeps working.
5. **A saved report stores the inputs, not the results.** Old links pick up price updates and
   fixes, and there is only one place where costs are worked out. The catch is that a report's
   figure can change after someone shares it.

## Limits

| What                           | Limit            | When it's reached                                     |
| ------------------------------ | ---------------- | ----------------------------------------------------- |
| Descriptions from one visitor  | 10 an hour       | The visitor is pointed to the form                    |
| AI calls from the whole site   | 80 a day         | The AI stops until midnight UTC. The form still works |
| Length of a description        | 1,000 characters | The box says how much to cut                          |
| Contact forms from one visitor | 5 an hour        | The visitor is asked to try again later               |
| Public links from one visitor  | 20 an hour       | The visitor is asked to try again later               |
| Emails to one address          | 3 a day          | The report is saved, and its link is shown on screen  |

- **Spend:** 80 of the largest possible AI calls cost less than $1, and a test
  checks that. The limit for the key is $5 a day.
- **Free AI plan:** Google may use free-plan text to improve its products, and the
  box says so. Google's terms also require a paid plan for visitors in the EEA,
  Switzerland and the UK, so a real launch needs one.
- **Counting:** the counts live in Postgres and go up before each AI call, so
  failed calls count and simultaneous calls can't slip past. If the count can't
  be read, the AI isn't called.
- **Windows:** an hour starts on the hour and a day starts at midnight UTC, so
  someone can use two allowances back to back around the change. Two days' worth
  of AI calls still costs less than $2.
- **Visitors:** a visitor is an IP address, or a /64 network for IPv6. Addresses
  are kept only in these counters. An expired counter is deleted the next time
  any limit is checked.

## Checks

| Command                | What it does                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run lint`         | ESLint                                                                        |
| `npm run typecheck`    | TypeScript                                                                    |
| `npm run format:check` | Prettier                                                                      |
| `npm test`             | Unit tests                                                                    |
| `npm run test:db`      | Tests against a real Postgres. They empty it, so its name must end in `_test` |
| `npm run test:e2e`     | Browser tests. Run `npm run build` first                                      |

CI runs all of these on every pull request and every push to `main`. [TESTS.md](TESTS.md)
lists every test and how to set up its database.

## More about the project

- **Engineering:** [ARCHITECTURE.md](ARCHITECTURE.md), [TESTS.md](TESTS.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PROMPTS.md](PROMPTS.md)
- **Business:** [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [LANDING_COPY.md](LANDING_COPY.md), [METRICS.md](METRICS.md)
