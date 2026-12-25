# Go-to-market

Meterline is fictional. Member counts link to their source. Targets are our own estimates.

## Who it's for

**The head of engineering at a seed or Series A software company with 10 to 50
people, whose product already runs on LLM APIs.** They chose the model at launch and own the bill, but have no time to revisit it.

We want the ones who spend $5,000 to $25,000 a month. Mercury's
[May 2026 survey][mercury] of 1,500 people who had helped start US companies puts
about a third of those with $1M to $10M in revenue in that band for AI. Below it, savings rarely justify a call. Far above it, someone already manages the bill.

## When they need it

Something has just forced the question:

- **A spend alert or invoice arrives**, and the founder asks why it doubled.
- **Their model is being retired.** OpenAI [shuts down GPT-4.1][deprecations] on
  14 January 2027, so every team on it must choose again now.
- **A board meeting is close**, and gross margin has to look better.

They search "reduce OpenAI API cost", "GPT-4.1 replacement" or "LLM cost calculator".

## Where they are

- **Reddit:** [r/LLMDevs][llmdevs], about 184,000 members.
- **Discord:** [Latent Space][latent], about 15,800 members.
- **Slack:** [MLOps Community][mlops], about 31,000 members.
- **Newsletters:** Latent Space, and [TLDR AI][tldr] with 1.2 million subscribers.
- **Hacker News:** Show HN, and threads about model prices.
- **X:** replies to price news from @OpenAIDevs and @AnthropicAI.

## The first 100 users in 30 days

A user is someone who completes a report. There is no paid budget, only 63 hours.

| Channel                 | What we do                                                                                            | Hours | Reports |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | ----: | ------: |
| Personal messages       | Write to 100 people who posted about their LLM bill, and offer to go through the report together      |    15 |      25 |
| Community answers       | Answer 40 cost questions with the full math in the reply. Link a report only where the rules allow it |    20 |      25 |
| Show HN                 | Post the live tool and the open price data, then answer every comment that day                        |     8 |      20 |
| Meterline Routing Index | Publish the first issue, described below                                                              |    12 |      15 |
| Product Hunt            | Launch in week 3, with the wording the first users gave us                                            |     8 |      10 |
| Shared reports          | Every report has a link and a preview image showing the savings                                       |     0 |       5 |

- **Week 1:** personal messages and answers, starting with teams leaving GPT-4.1. Fix whatever confuses people.
- **Week 2:** Show HN. The [median post gets 2 points][showhn], so the plan counts on
  20 reports, not a hit. The rules favour tools that [need no signup][rules], and ours doesn't.
- **Week 3:** Product Hunt.
- **Week 4:** the first Routing Index, offered to Latent Space and TLDR AI as a story.

## The channel only Meterline has

**The Meterline Routing Index.** Meterline's gateway sees which small models real
requests are sent to, and how often they have to be sent again to a bigger one.
Each month it would publish the results by task: "71% of extraction requests ran on
a small model" (an invented example). A calculator site can copy prices, but it
can't copy this. It would only show totals, from customers who agree.

Each figure links to Overtoken, so readers can check their own workload.

## What a good first week looks like

| Measure                                         | Target |
| ----------------------------------------------- | -----: |
| Visits                                          |    250 |
| Completed reports                               |     40 |
| Reports showing over $1,000 a month in savings  |      8 |
| People who save a report or ask for a call      |      4 |
| Calls booked                                    | 1 or 2 |
| Reports opened by someone other than the author |      6 |

If visitors start the form but don't finish, we fix it before the next launch.

[mercury]: https://mercury.com/blog/startup-economics-report-2026
[deprecations]: https://developers.openai.com/api/docs/deprecations
[llmdevs]: https://thehiveindex.com/communities/r-llmdevs/
[latent]: https://discord.com/servers/latent-space-nee-devinvest-822583790773862470
[mlops]: https://mlops.community/blog/mlops-community-2-0
[tldr]: https://tldr.tech/advertise/audiences/ai-engineers
[showhn]: https://danfking.github.io/blog/2026/04/23/show-hn-by-the-numbers/
[rules]: https://news.ycombinator.com/showhn.html
