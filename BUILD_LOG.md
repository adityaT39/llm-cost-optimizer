# Build log

Dates are in Indian Standard Time. Hours are estimates from memory, and a couple
of days were about 3.

## Day 1 — 2026-12-22

**Hours worked:** About 2.5  
**Shipped today:** The live site on Vercel, with a home page, a health check, tests, and CI that lints, type-checks, tests and scans for secrets on every push.  
**Learned:** Without a domain, Resend only delivers to the account's owner.  
**Stuck on:** Keeping the cost at $0, so we show the report link on screen.  
**Tomorrow:** Collect prices and quality scores, then build the cost engine.

## Day 2 — 2026-12-23

**Hours worked:** About 1 to 2  
**Shipped today:** Sourced prices for 27 models from six providers, quality tiers from published benchmarks, the cost engine, the workload form, the savings report and the plain-English description box.  
**Learned:** The lowest list price isn't always the cheapest, because caching can change the order.  
**Stuck on:** Whether "must stay frontier" work may move. We allowed a cheaper frontier model.  
**Tomorrow:** Add the database, contact forms, email, usage limits and shareable reports.

## Day 3 — 2026-12-24

**Hours worked:** About 1 to 2  
**Shipped today:** Saved reports, contact forms, the report email, usage limits, public links with preview images, fixes from a first-time visitor test, ARCHITECTURE.md and TESTS.md.  
**Learned:** A limit must be counted and checked in one database step, or simultaneous requests slip past.  
**Stuck on:** No live keys, so email and the AI were tested with stand-ins.  
**Tomorrow:** Write the four business files and finish the README.

## Day 4 — 2026-12-25

**Hours worked:** About 1 to 2  
**Shipped today:** GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md, and the README with screenshots and five decisions.  
**Learned:** The more the tool saves a customer, the less Meterline earns.  
**Stuck on:** Unit economics rest on assumptions, because Meterline is fictional.  
**Tomorrow:** Review all the code and fix what it finds.

## Day 5 — 2026-12-26

**Hours worked:** About 1 to 2  
**Shipped today:** Fixes from the code review. The largest was in the cost engine, which missed plans that are only cheaper once caching is counted.  
**Learned:** A brute-force check finds mistakes that hand-picked tests miss.  
**Stuck on:** The engine hid a plan $5,830 a month cheaper, because it priced each change alone.  
**Tomorrow:** Finish the conversations, recheck prices, audit everything against the brief and submit.

## Day 6 — 2026-12-27

**Hours worked:** About 1 to 2  
**Shipped today:** Rechecked every price and benchmark score, corrected the unit economics after an audit against the brief, moved the description box from Groq to Gemini, and connected the live database, email and AI.  
**Learned:** Each app needs its own database.  
**Stuck on:** Groq's sign-in failed, so we moved to Gemini.  
**Tomorrow:** Nothing. This is the last day.

## Assumptions

The brief allows no questions during the week, so we chose these ourselves.

1. **Days:** Day 1 is 22 December and Day 6 is 27 December, in IST.
2. **Order of changes:** cheaper model, routing, caching, batch, then Meterline's 20%. The model comes first because cache and batch prices depend on it.
3. **Headline total:** Meterline's 20% is left out of the savings and shown separately.
4. **Routing split:** the share of easy requests varies by task. Work marked "must stay frontier" is never routed, but it can move to a cheaper frontier model. We first planned to leave it alone and changed that on Day 2.
5. **Savings from $50 to $1,000 a month:** normal results with a small mention of Meterline.
6. **Book a call:** the button saves a request and says Meterline is fictional.
7. **Shared reports:** role and spend band are hidden, along with email and company name.
8. **Model sizes:** a provider that sells fewer than three sizes is listed with all it has.
9. **Demo video:** a short captioned recording, kept in the repo so the link needs no account.
10. **No email domain:** report emails reach only the site's owner. Everyone else gets the link on screen.
