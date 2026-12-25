import { LEVERS, type Report } from "@/lib/engine/types";
import { formatMoney } from "@/lib/format";
import { LEVER_NAMES } from "./lever-names";

interface Bar {
  name: string;
  amount: string;
  note?: string;
  /** Position and length, as shares of today's cost. */
  start: number;
  length: number;
  isSaving: boolean;
}

/** Steps down from today's cost to the optimised cost, one lever at a time. */
function getBars(report: Report): Bar[] {
  const today = report.currentMonthlyCost;
  let remaining = today;

  const levers = LEVERS.map((lever): Bar => {
    const saving = report.savingsByLever[lever];
    const alone = report.savingsOnItsOwn[lever];
    const isPartOfSwitch = report.lines.some(({ levers }) =>
      levers.some(({ includes }) => includes.includes(lever)),
    );
    remaining -= saving;
    return {
      name: LEVER_NAMES[lever],
      amount: saving > 0 ? `−${formatMoney(saving)}` : formatMoney(0),
      note: isPartOfSwitch
        ? "Counted in the cheaper model, which only costs less because of it"
        : saving === 0 && alone > 0
          ? `Would save ${formatMoney(alone)} as your only change, but little or nothing on top of the others`
          : undefined,
      start: Math.max(0, remaining / today),
      length: saving / today,
      isSaving: true,
    };
  });

  const total = (name: string, cost: number): Bar => ({
    name,
    amount: formatMoney(cost),
    start: 0,
    length: cost / today,
    isSaving: false,
  });
  return [
    total("Today", today),
    ...levers,
    total("Optimised", report.optimisedMonthlyCost),
  ];
}

export function LeverChart({ report }: { report: Report }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-8">
      <h2 className="text-xl font-semibold">Where the savings come from</h2>
      <p className="mt-1 text-muted">Cost per month, after each change</p>
      <ol className="mt-6 flex flex-col gap-4">
        {getBars(report).map((bar) => (
          <li
            key={bar.name}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_1fr_6rem]"
          >
            <span className={bar.isSaving ? "" : "font-semibold"}>
              {bar.name}
            </span>
            <span className="text-right font-semibold tabular-nums sm:order-last">
              {bar.amount}
            </span>
            <span
              aria-hidden
              className="relative col-span-2 h-5 rounded-r bg-background sm:col-span-1"
            >
              {bar.length > 0 && (
                <span
                  className={`absolute inset-y-0 min-w-0.5 rounded-r ${bar.isSaving ? "bg-accent" : "bg-foreground"}`}
                  style={{
                    left: `min(${bar.start * 100}%, 100% - 2px)`,
                    width: `${bar.length * 100}%`,
                  }}
                />
              )}
            </span>
            {bar.note && (
              <span className="order-last col-span-2 text-sm text-muted sm:col-start-2">
                {bar.note}
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-6 border-t border-line pt-4 text-sm text-muted">
        We apply the changes in this order and price each one on top of the
        last, so no saving is counted twice. The model comes first because
        caching and batch prices belong to a model. Routing then decides which
        requests stay on it. Caching and batch come last because they only
        change the price of the traffic left on each model.
      </p>
    </section>
  );
}
