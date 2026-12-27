# Tests

CI runs every test below on each pull request and each push to `main`. No test
calls Gemini or Resend, so they need no keys and cost nothing. You need Node.js 22 or
later. Run `npm install` first.

| Kind     | Command            | Needs                                                                                 |
| -------- | ------------------ | ------------------------------------------------------------------------------------- |
| Unit     | `npm test`         | Nothing                                                                               |
| Database | `npm run test:db`  | A Postgres database whose name ends in `_test`. The tests empty it                    |
| Browser  | `npm run test:e2e` | `npm run build` first, Chromium (`npx playwright install chromium`) and that database |

To set up the database, with Docker:

```bash
docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=overtoken_test postgres:17
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/overtoken_test
sleep 5 # Gives Postgres time to start.
npm run db:migrate
```

Tests the brief asks for:

- **Levers aren't double-counted:** "Combined levers: does not double-count savings" in `src/lib/engine/optimise.test.ts`.
- **LLM output is validated:** the `parseOutput` tests in `src/lib/intake/intake.test.ts`.

One line here can stand for many runs with different values.

## Unit tests

### `src/lib/engine/optimise.test.ts`

The cost engine.

- Current cost: multiplies tokens by the published prices
- Model downgrade: picks the cheapest model that meets the requirement
- Model downgrade: compares models on their final cost, not their list price
- Model downgrade: moves to a model with a higher list price if its caching makes it cheaper
- Model downgrade: stays with the same provider when two models cost the same
- Model downgrade: suggests nothing for savings too small to be worth a change
- Model downgrade: only moves frontier work to another frontier model
- Model downgrade: never recommends a model that costs more
- Prompt caching: prices repeated input at the cached rate
- Prompt caching: finds no saving when requests are too rare to keep the cache warm
- Prompt caching: ignores prefixes below the provider's minimum length
- Prompt caching: estimates the hit rate from traffic
- Batch pricing: halves the price of the requests that can wait
- Batch pricing: does not route to a model that would lose the batch discount
- Batch pricing: finds no saving where the provider has no batch discount
- Routing: moves the easy share to a cheaper model and keeps the rest
- Routing: shows what routing would save while keeping the current model
- Routing: leaves work that must stay frontier alone
- Combined levers: does not double-count savings
- Combined levers: counts caching on the new model, not the one being replaced
- Every kind of workload: saves at least as much as the best single lever, and never adds cost
- Model options: never lists one that beats the recommended plan by more than $1
- Model options: lists the recommended model and the cheapest alternatives
- Model options: shows one price for the recommended model, on its card and in the plan
- Model options: marks the current model
- Report: adds up its lines
- Report: keeps Meterline's 20% out of the optimised total
- Report: rates a saving a month as low, medium or high
- Report: handles an empty workload
- `describePlan`: says to keep the model when nothing would save money
- `describePlan`: lists every change
- `explainCheaperOption`: explains a tie that went to the smaller change
- `explainCheaperOption`: says nothing when the recommended model is the cheapest option
- Warnings about keeping the current model: says when the model is rated below the quality asked for
- Warnings about keeping the current model: says when the model is about to shut down
- Warnings about keeping the current model: stays quiet when the model meets the requirement
- Breaks a tie by adding as few new providers as possible

### `src/lib/intake/intake.test.ts`

Validating LLM output, and the intake endpoint.

- `parseOutput`: accepts output that follows the schema
- `parseOutput`: rejects broken output: not JSON, cut off, missing or extra fields, unknown models, wrong types, out-of-range numbers, too many workloads
- `toLine`: marks every value the text didn't state
- `toLine`: marks a missing value as guessed even if the AI claims it was stated
- `toLine`: turns hourly, daily, weekly and yearly volumes into monthly ones
- `toLine`: asks the user to check a volume that was converted to a month
- `toLine`: leaves unknown models and volumes blank, so the form asks for them
- `POST /api/intake`: returns form lines for a good answer
- `POST /api/intake`: asks for JSON in our schema and caps the length of the answer
- `POST /api/intake`: says the AI is off, and calls nothing, when there is no key
- `POST /api/intake`: stays off without a database, because the spend cap needs one
- `POST /api/intake`: never calls the AI when the description is empty, too long or malformed
- `POST /api/intake`: reports output that breaks the schema as a failure
- `POST /api/intake`: reports a timeout as a failure
- `POST /api/intake`: reports a used-up rate limit as busy
- `POST /api/intake`: reports a blocked answer, which has no text, as a failure
- `POST /api/intake`: says so when it finds no workloads
- `POST /api/intake`: logs a request ID but never the description or the key
- Never logs an error that could quote the text or the key
- Keeps PROMPTS.md in step with the prompt and schema

### `src/lib/catalog/catalog.test.ts`

Prices, sources and quality tiers.

- Model prices: every model cites official pages and a date
- Model prices: every model has cache and batch prices that make sense
- Model prices: has unique ids and rejects unknown ones
- Model prices: covers a flagship and a smallest model for all six providers
- Quality tiers: has scores for exactly the models that can be recommended
- Quality tiers: gives older models no tier
- Quality tiers: does not let one good benchmark make a small model frontier
- Quality tiers: keeps a model without an overall score at basic
- Quality tiers: marks a model that fails a task's minimum as unfit
- Source files: PRICING_SOURCES.md matches the prices in the code
- Source files: MODEL_TIERS.md matches the tiers in the code

### `src/lib/workload/workload.test.ts`

Reading the form and restoring saved answers.

- `parseLine`: turns form text into the numbers and shares the engine needs
- `parseLine`: explains every missing answer in an empty line
- `parseLine`: rejects unclear or out-of-range token counts
- `parseLine`: reads "40k", "1.5M", "40,000" and "40 000"
- `parseLine`: rejects anything but 0 to 100 as a percentage
- `parseLine`: reads "60", "60%" and " 60 % " as 60%
- `parseLine`: rejects a model that isn't in the catalog
- `parseWorkload`: returns nothing if any line is incomplete
- `restoreDrafts`: brings back exactly what was saved, even if it is incomplete
- `restoreDrafts`: starts a new form when the saved text is unreadable

### `src/lib/format.test.ts`

Money and percentages.

- `formatMoney`: shows cents only on small amounts
- Keeps every digit of a published token price
- Never rounds a saving up to 100%

### `src/lib/reports/share-text.test.ts`

The words on shared links.

- Shares the yearly savings
- Boasts about a lean bill only when nothing needs attention

### `src/lib/limits/limits.test.ts`

The daily AI spend cap.

- Can't spend $5 a day, even if every call is as large as possible

### `src/lib/limits/visitor.test.ts`

Telling visitors apart.

- `getVisitor`: reads IPv4, IPv4 inside IPv6, address lists and no address
- `getVisitor`: counts a whole IPv6 network as one visitor

### `src/app/api/health/route.test.ts`

The health check.

- `GET /api/health`: reports the deployed commit

### `src/lib/tests-doc.test.ts`

This file.

- Lists every test file in TESTS.md

## Database tests

These use a real Postgres. Gemini and Resend are replaced with stand-ins.

### `src/lib/limits/limits.db.test.ts`

Counting uses.

- `countUse`: allows uses up to the limit, then blocks
- `countUse`: counts each visitor and each limit separately
- `countUse`: allows uses again in the next window, and forgets the old one
- `countUse`: holds when many requests arrive at once

### `src/app/api/intake/route.db.test.ts`

Limits on the AI.

- Stops one visitor at the hourly limit, but not other visitors
- Stops calling the AI once the daily cap is reached
- Counts failed calls too, because they can still cost money
- Doesn't call the AI when the count can't be read

### `src/app/api/leads/route.db.test.ts`

Contact forms and email.

- Saving a lead: stores the contact details and a report anyone can load
- Saving a lead: keeps contact details out of the report, even if they are sent there
- Saving a lead: needs only an email address
- Saving a lead: saves nothing for bad input, such as a wrong email address or a huge body
- Saving a lead: says saving is off when there is no database
- The report email: links to our own site, whatever host the request names
- The report email: reports whether Resend sent, refused or failed, and still saves
- The report email: still saves when Resend can't be reached or has no key
- Gives the visitor the link even if the email count fails after saving
- Limits: stops one visitor at the hourly limit, but not other visitors
- Limits: stops emailing an address after its daily limit, but still saves
- Never logs contact details or the key

### `src/app/api/reports/route.db.test.ts`

Public links.

- Saves a report that its link can load
- Rejects a workload that breaks the rules
- Stops one visitor at the hourly limit, but not other visitors
- Finds nothing for a malformed or unknown ID

## Browser tests

Each one runs at desktop and phone size. Several also check the page for
accessibility problems with axe. Set `BASE_URL` to run them against a deployed
site. The tests that save data are skipped there.

### `tests/e2e/home.spec.ts`

The home page.

- A first-time visitor sees what the tool does
- The home page has no detectable accessibility violations
- The server responds to a health check

### `tests/e2e/workload.spec.ts`

The form and the report.

- The example goes from the form to a full report
- The form keeps its answers after a reload
- Missing answers are explained, and the first one gets focus
- Large savings show Meterline prominently
- The example names what committed capacity could save
- Small savings are reported honestly
- The results page without a workload points back to the form
- Clearing the form can be undone
- A model below the quality asked for gets a warning
- A model that shuts down soon is never called fine to keep
- A removed workload can be brought back, and focus is never lost
- An unknown address leads back to the tool

### `tests/e2e/intake.spec.ts`

The plain-English description box.

- A description fills in the form, for the user to check first
- A guess stops being marked once the user changes it
- A description never silently replaces what the user typed
- An answer that arrives after the user moved on never changes their report
- The form still works when the AI is turned off
- The form still works when the AI is used too often
- The form still works when the AI has used up its daily budget
- The form still works when the AI is busy
- The form still works when the AI fails
- The form still works when the AI returns nonsense
- Text that is too long is kept, and the user is told

### `tests/e2e/leads.spec.ts`

Contact forms and saved reports.

- A saved report opens from its own link, without contact details
- Editing the numbers clears the link to the old report
- High savings offer a call
- Low savings offer price alerts, and no call
- A wrong email address is explained and gets focus
- A visitor who sends too many forms is told, and keeps their answers
- The page explains a "sent" email
- The page explains a "restricted" email
- The page explains a "limited" email
- An unknown report link says so, and stays out of search

### `tests/e2e/share.spec.ts`

Public links and previews.

- Sharing a report: a link can be made and copied without an email address
- Sharing a report: new numbers need a new link
- Sharing a report: the public page shows the report and invites visitors to try it
- Sharing a report: link previews show the savings figure
- Sharing a report: no contact detail reaches the public page or its data
- Sharing a report: a report with nothing to save doesn't claim any savings
- Sharing a report: an unknown report has no preview image
- The home page has a preview image too
