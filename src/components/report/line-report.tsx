import { TASKS } from "@/lib/catalog/tiers";
import { describePlan } from "@/lib/engine/explain";
import type { LineResult } from "@/lib/engine/types";
import { formatCount, formatMoney } from "@/lib/format";
import { REQUIREMENTS } from "@/lib/workload/schema";
import { LEVER_NAMES } from "./lever-names";
import { ModelOptions } from "./model-options";

export function LineReport({
  result,
  number,
}: {
  result: LineResult;
  number: number;
}) {
  const { line, currentModel, levers, warnings } = result;

  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-8">
      <div>
        <h2 className="text-xl font-semibold">
          Workload {number}: {TASKS[line.task]}
        </h2>
        <p className="mt-1 text-muted">
          {formatCount(line.requestsPerMonth, "request")} a month,{" "}
          {formatCount(line.inputTokens, "token")} in and{" "}
          {formatCount(line.outputTokens, "token")} out.{" "}
          {REQUIREMENTS[line.requirement].label}.
        </p>
      </div>

      <dl className="grid gap-5 sm:grid-cols-[1fr_2fr_1fr]">
        <Step label="Today" amount={result.currentMonthlyCost}>
          {currentModel.name}
        </Step>
        <Step label="Recommended" amount={result.optimisedMonthlyCost}>
          {describePlan(result.plan, currentModel)}
        </Step>
        <Step label="You'd save" amount={result.monthlySavings} />
      </dl>

      <div className="rounded-lg bg-accent-soft p-4">
        <p className="font-medium">{result.reason}</p>
        {levers.length > 1 && (
          <details className="mt-2">
            <summary className="cursor-pointer text-sm underline underline-offset-4">
              See every change
            </summary>
            <ul className="mt-3 flex flex-col gap-3 text-sm">
              {levers.map(({ lever, monthlySavings, reason }) => (
                <li key={lever}>
                  <strong>
                    {LEVER_NAMES[lever]} saves {formatMoney(monthlySavings)} a
                    month.
                  </strong>{" "}
                  {reason}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {warnings.length > 0 && (
        <ul className="flex flex-col gap-2 rounded-lg border border-danger p-4">
          {warnings.map((warning) => (
            <li key={warning}>
              <strong className="text-danger">Check this:</strong> {warning}
            </li>
          ))}
        </ul>
      )}

      <ModelOptions result={result} />
    </section>
  );
}

function Step({
  label,
  amount,
  children,
}: {
  label: string;
  amount: number;
  children?: string;
}) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <span className="block text-2xl font-semibold tracking-tight">
          {formatMoney(amount)}
          <span className="text-sm font-normal tracking-normal text-muted">
            {" "}
            a month
          </span>
        </span>
        {children}
      </dd>
    </div>
  );
}
