# Unit economics

Meterline is fictional, so inputs marked "assumed" are our estimates. A customer is worth about **$19,200**, costs about **$8,900** to win in the
first month, and finding customers pays for itself if **1.8%** of reports lead to a call. Building and running the tool isn't included.

## What a customer is worth

| Step                                                      |           Value |
| --------------------------------------------------------- | --------------: |
| LLM spend before, at list price (assumed)                 | $10,000 a month |
| Spend left after Overtoken's changes (assumed 50% saving) |  $5,000 a month |
| Price through Meterline, 20% off list (from the brief)    |  $4,000 a month |
| Contract value                                            |  $48,000 a year |
| Gross margin (assumed)                                    |             20% |
| Gross profit                                              |    $800 a month |
| Customer lifetime (assumed)                               |       24 months |
| **Lifetime gross profit**                                 |     **$19,200** |

- **The tool shrinks its own prize.** Meterline earns on the $5,000 that is left, not
  the $10,000 the customer spends now.
- **The margin is thin.** Reselling inference at cost [earns nothing][tunguz], and
  OpenRouter's gateway charges [5.5%][openrouter]. To sell at 20% off and keep 20%,
  Meterline must buy at 36% off list: $100 of list price sells for $80 and costs $64.

## What a customer costs, by channel

Hours and reports come from [GTM.md](GTM.md). An hour costs $100 and each sales call
$300 (both assumed). We assume 8% of reports from personal messages lead to a call, because we choose those people for their bills, and 3% of the rest. One call in five
becomes a customer.

| Channel           | Reports |    Calls | Customers |       Cost | Cost per customer |
| ----------------- | ------: | -------: | --------: | ---------: | ----------------: |
| Personal messages |      25 |     2.00 |      0.40 |     $2,100 |            $5,250 |
| Community answers |      25 |     0.75 |      0.15 |     $2,225 |           $14,833 |
| Show HN           |      20 |     0.60 |      0.12 |       $980 |            $8,167 |
| Routing Index     |      15 |     0.45 |      0.09 |     $1,335 |           $14,833 |
| Product Hunt      |      10 |     0.30 |      0.06 |       $890 |           $14,833 |
| Shared reports    |       5 |     0.15 |      0.03 |        $45 |            $1,500 |
| **Total**         | **100** | **4.25** |  **0.85** | **$7,575** |        **$8,912** |

A customer returns 2.2 times their cost and pays it back in 11 months. Three times is the usual target, so the first month is for learning. Later months should cost less as old answers and links keep working.

## The conversion rates we need

Finding people costs $6,300 per 100 reports, or $63 a report. A call is worth
20% × $19,200 − $300 = $3,540.

- **To break even:** $63 ÷ $3,540 = **1.8%** of reports must lead to a call, if one
  call in five closes.
- **At the planned 4.25%:** **9.3%** of calls must close. ($63 ÷ 4.25% + $300) ÷ $19,200.
- **To return three times the cost:** **6.4%** of reports must lead to a call.
  $63 ÷ (20% × $6,400 − $300).

## $1M ARR in 18 months

$1M ÷ $48,000 is 21 customers. If one in 24 leaves each month, Meterline must win
about 1.6 a month, or 29 in all. That takes 146 calls and about 3,430 reports,
or **190 reports a month**.

All of this would have to be true:

1. **Traffic lasts.** 190 reports a month is nearly twice the first month's plan, long after launch.
2. **Sharing does more.** At today's 0.63 hours a report, 190 reports take
   120 hours a month. If shared reports brought in half, that would fall to 60.
3. **Big bills find us.** The average customer still spends $10,000 a month. At
   $5,000, Meterline would need 42 customers.
4. **Usage grows as fast as prices fall.** Revenue is a share of list price, so a
   price cut shrinks every contract.

$1M ARR at a 20% margin is $200,000 a year in gross profit. That pays for a small team, so this can't be Meterline's only source of customers.

## What we'd check first

The report-to-call rate, then whether Meterline can really buy at 36% off list.

[tunguz]: https://www.tomtunguz.com/so-you-want-to-sell-inference/
[openrouter]: https://research.contrary.com/company/openrouter
