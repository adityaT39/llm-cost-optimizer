import { TASKS, type TaskType } from "@/lib/catalog/tiers";
import type { Model } from "@/lib/catalog/types";
import {
  COMMITTED_DISCOUNT,
  EASY_REQUEST_SHARE,
  ROUTING_SOURCE_URL,
} from "@/lib/engine/assumptions";
import type { Report } from "@/lib/engine/types";
import { formatDate, formatPercent } from "@/lib/format";
import { TIERS_URL } from "./tiers-url";

/** Every model the report names or prices, without repeats. */
const modelsIn = (report: Report): Model[] => [
  ...new Set(
    report.lines.flatMap(({ currentModel, options, plan }) => [
      currentModel,
      ...(plan.routing ? [plan.routing.model] : []),
      ...options.map(({ model }) => model),
    ]),
  ),
];

export function Assumptions({ report }: { report: Report }) {
  const models = modelsIn(report);
  const [oldestCheck] = models.map(({ checkedOn }) => checkedOn).sort();
  // The line's own warning already covers a shutdown.
  const priceNotes = models.filter(
    ({ note, shutsDownOn }) => note && !shutsDownOn,
  );
  const tasks = [...new Set(report.lines.map(({ line }) => line.task))];

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">What these numbers assume</h2>
      <ul className="flex max-w-3xl list-disc flex-col gap-2 pl-5 text-muted">
        <li>
          Prices are the providers&apos; public list prices, last checked on{" "}
          {formatDate(oldestCheck)}. If you already use caching, batch prices or
          a negotiated discount, you pay less today and would save less.
        </li>
        {priceNotes.map(({ id, name, note }) => (
          <li key={id}>
            {name}: {note}
          </li>
        ))}
        <li>
          Quality tiers come from{" "}
          <a href={TIERS_URL} className="underline underline-offset-4">
            public benchmarks
          </a>
          , not from your data. Test a new model on your own prompts before you
          switch.
        </li>
        <li>
          Every model is priced on the token counts you entered. Models that
          think before they answer can write more tokens, which would cost more
          than we show.
        </li>
        <li>
          {describeRouting(tasks)} They are our own estimate, set below what{" "}
          <a href={ROUTING_SOURCE_URL} className="underline underline-offset-4">
            RouteLLM
          </a>{" "}
          measured on chats. Work that must stay frontier is never routed.
        </li>
        <li>
          Caching savings allow for requests that arrive after the cache has
          expired. We assume requests are spread evenly through the month.
        </li>
        <li>
          Meterline&apos;s discount is a flat{" "}
          {formatPercent(COMMITTED_DISCOUNT)} off list price. It is never part
          of your savings above.
        </li>
      </ul>
    </section>
  );
}

function describeRouting(tasks: TaskType[]): string {
  const shares = tasks.map(
    (task) => `${formatPercent(EASY_REQUEST_SHARE[task])} for ${TASKS[task]}`,
  );
  return `For routing, we assume this share of requests is easy enough for a small model: ${new Intl.ListFormat("en-US").format(shares)}.`;
}
