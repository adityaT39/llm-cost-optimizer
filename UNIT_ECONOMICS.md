# Unit economics

Meterline is fictional, so inputs marked "assumed" are our estimates. If customers cut half their bill, one is worth **$19,200** and costs **$8,900** to win in the first month. If they cut 86%, as in our example, Meterline **loses money** on each. Building the tool isn't included.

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

- **Why 50%.** Reports often show more, and our example shows 86%. We assume teams move one workload at a time and leave part of the bill alone.
- **The margin is thin.** Reselling at cost [earns nothing][tunguz], and OpenRouter charges [5.5%][openrouter]. To sell at 20% off and keep 20%, Meterline must buy at 36% off list.

**The tool shrinks its own prize.** Meterline earns only on what is left:

| Bill cut by | Lifetime profit | Reports that must lead to a call | Customers for $1M ARR |
| ----------- | --------------: | -------------------------------: | --------------------: |
| 50%         |         $19,200 |                             1.8% |                    21 |
| 70%         |         $11,520 |                             3.1% |                    35 |
| 86%         |          $5,376 |                             8.1% |                    75 |

Above 77%, a customer earns less than they cost. So we need customers whose use grows.

## What a customer costs, by channel

Hours and reports come from [GTM.md](GTM.md). An hour costs $100 and each sales call
$300 (both assumed). We assume 8% of reports from personal messages lead to a call, because we pick people with big bills, and 3% of the rest. One call in five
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

At a 50% cut, a customer returns 2.2 times their cost. The target is three.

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

This would have to be true:

1. **Traffic lasts.** 190 a month is nearly twice the first month's plan.
2. **Sharing does more.** At 0.63 hours a report, 190 reports take
   120 hours a month.
3. **Customers keep half their spend.** See the table above.
4. **Usage grows as fast as prices fall.** A price cut shrinks every contract.

That is only $200,000 a year in gross profit.

## What we'd check first

How much of their bill the first customers really cut, then the report-to-call rate.

[tunguz]: https://www.tomtunguz.com/so-you-want-to-sell-inference/
[openrouter]: https://research.contrary.com/company/openrouter
