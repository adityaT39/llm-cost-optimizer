import Link from "next/link";
import { BookCall } from "@/components/leads/book-call";
import { PriceAlert } from "@/components/leads/price-alert";
import {
  COMMITTED_DISCOUNT,
  LOW_SAVINGS_BELOW,
} from "@/lib/engine/assumptions";
import { toWorkload } from "@/lib/engine/to-workload";
import type { Report } from "@/lib/engine/types";
import { formatMoney, formatPercent } from "@/lib/format";

/** What to do next. How loudly it mentions Meterline depends on the savings. */
export function SavingsMessage({
  report,
  isOwner,
}: {
  report: Report;
  isOwner: boolean;
}) {
  const extra = formatMoney(report.committedCapacityMonthlySavings);
  const isExtraWorthNaming =
    report.committedCapacityMonthlySavings >= LOW_SAVINGS_BELOW;
  const discount = formatPercent(COMMITTED_DISCOUNT);

  switch (report.savingsLevel) {
    case "low":
      return (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <LowSavingsText report={report} />
          {isOwner && <PriceAlert workload={toWorkload(report)} />}
        </section>
      );
    case "medium":
      return (
        <p className="text-muted">
          Meterline sells committed capacity at a flat {discount} off list
          price, which could save you up to another {extra} a month. That
          isn&apos;t in the numbers above.
        </p>
      );
    case "high":
      return (
        <section className="rounded-2xl bg-accent p-5 text-on-accent sm:p-8">
          <h2 className="text-2xl font-semibold text-balance">
            Put these savings to work with Meterline
          </h2>
          <p className="mt-2 max-w-2xl">
            Meterline&apos;s gateway sends each request to the cheapest model
            that can handle it. Its committed capacity is a flat {discount} off
            list price, on top of the savings above.
            {isExtraWorthNaming &&
              ` That could take up to another ${extra} a month off your optimised cost.`}
          </p>
          {isOwner ? (
            <BookCall workload={toWorkload(report)} />
          ) : (
            <Link
              href="/"
              className="mt-4 inline-block font-medium underline underline-offset-4"
            >
              Check your own bill to book a call
            </Link>
          )}
        </section>
      );
  }
}

function LowSavingsText({ report }: { report: Report }) {
  const hasWarnings = report.lines.some(({ warnings }) => warnings.length > 0);
  const isLean = report.monthlySavings === 0;

  // "Keep what you have" is bad advice for a model that is about to shut down.
  if (isLean && hasWarnings) {
    return (
      <>
        <h2 className="text-xl font-semibold">
          We found nothing cheaper, but you may still need to move
        </h2>
        <p className="mt-2 max-w-2xl text-muted">
          At least one of your models has a problem that its price doesn&apos;t
          show. The warnings below say what it is and what to do.
        </p>
      </>
    );
  }
  return (
    <>
      <h2 className="text-xl font-semibold">
        {isLean
          ? "You're already paying about as little as you can"
          : "There isn't much to save here"}
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        {isLean
          ? "We couldn't find a change worth making, so we suggest keeping what you have."
          : `We found less than ${formatMoney(LOW_SAVINGS_BELOW)} a month. That may not be worth the time it takes to switch and test.`}
      </p>
    </>
  );
}
