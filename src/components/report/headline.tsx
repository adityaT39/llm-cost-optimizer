import type { Report } from "@/lib/engine/types";
import { formatMoney, formatPercent } from "@/lib/format";

export function Headline({ report }: { report: Report }) {
  const { currentMonthlyCost, optimisedMonthlyCost, monthlySavings } = report;
  const flagged = report.lines.flatMap(({ warnings }, index) =>
    warnings.length > 0 ? [String(index + 1)] : [],
  );

  return (
    <section className="flex flex-col gap-8 rounded-2xl border border-line bg-surface p-5 sm:p-8">
      <h1 className="flex flex-col gap-1">
        <span className="text-lg text-muted">You could save</span>
        <span className="text-5xl font-semibold tracking-tight wrap-anywhere text-accent sm:text-7xl">
          {formatMoney(report.annualSavings)}
        </span>
        <span className="text-lg text-muted">a year</span>
      </h1>
      {monthlySavings > 0 && (
        <p className="max-w-2xl text-muted">
          An estimate from public list prices and the token counts you entered.
          A new model may write longer answers, which would lower this saving,
          so try it on a small share of your traffic before you switch.
        </p>
      )}
      {flagged.length > 0 && (
        <p className="max-w-2xl font-medium">
          Before you act on this, read the warning on workload{" "}
          {new Intl.ListFormat("en-US").format(flagged)}.
        </p>
      )}
      <dl className="grid gap-5 border-t border-dashed border-field pt-6 sm:grid-cols-3">
        <Figure label="You spend today" amount={currentMonthlyCost} />
        <Figure label="You could spend" amount={optimisedMonthlyCost} />
        <Figure
          label={`You'd save ${formatPercent(monthlySavings / currentMonthlyCost)}`}
          amount={monthlySavings}
        />
      </dl>
    </section>
  );
}

function Figure({ label, amount }: { label: string; amount: number }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="text-3xl font-semibold tracking-tight wrap-anywhere">
        {formatMoney(amount)}
        <span className="text-base font-normal tracking-normal text-muted">
          {" "}
          a month
        </span>
      </dd>
    </div>
  );
}
