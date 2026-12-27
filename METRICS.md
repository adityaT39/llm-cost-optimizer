# Metrics

## North Star: qualified leads a month

**People whose report shows over $1,000 a month in savings, and who save it or ask
for a call.**

Overtoken helps a team a few times a year: when the bill jumps, a model is retired or
prices change. Daily or weekly use would say nothing about whether it works. This
number rises only when the right person arrives, trusts the result and wants to act
on it. That is good for them and is who Meterline sells to.

It has one weakness. It rewards large savings figures, so it must never be a reason
to loosen an assumption. The share of booked calls where Meterline agrees with the
report keeps it honest.

## Three inputs that drive it

| Input                                                                     | First-month target | What moves it                                   |
| ------------------------------------------------------------------------- | -----------------: | ----------------------------------------------- |
| **Completed reports**                                                     |                100 | Channels, shared links, an easier form          |
| **High-savings share:** reports over $1,000 a month                       |                20% | Reaching teams with real bills, not hobbyists   |
| **Trust rate:** high-savings visitors who save a report or ask for a call |                50% | Clear reasons, visible sources, honest warnings |

Multiplied together, that is 10 qualified leads in the first month. The plan in
[UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) needs about 4 of them to book a call.

## What to instrument first

The database already stores each lead's type, date and monthly savings, so the North Star can be counted today. People who only make a public link leave no details, so they aren't leads:

```sql
select date_trunc('month', created_at) as month,
       count(distinct lower(email)) as qualified_leads
from leads
where monthly_savings > 1000 and kind in ('report', 'call')
group by month;
```

Nothing yet counts the people who left without saving. The first thing to add is one
anonymous event, **report shown**, with the savings band and whether the visitor came
from a shared link. It gives the other two inputs and shows whether sharing works. It
needs no cookie, name or workload.

Next would be **form started**, to find where people give up.

## What would make us change direction

- **Fewer than 10 of the first 100 reports are over $1,000 a month.** We are reaching the
  wrong people. We'd stop the broad launches and message teams with known bills.
- **Fewer than 2 of the first 20 high-savings visitors leave their details.** The right
  people came and didn't believe us. We'd stop promoting it and watch five of them read
  their report.
- **Fewer than 1.8% of the first 300 reports lead to a call.** Finding customers this way
  loses money, even if they cut only half their bill. We'd drop the sales call and test self-serve signup for the gateway.
