import { PROVIDERS } from "@/lib/catalog/types";
import { explainCheaperOption } from "@/lib/engine/explain";
import type { LineResult, ModelOption } from "@/lib/engine/types";
import { formatMoney, formatTokenPrice } from "@/lib/format";
import { TIERS_URL } from "./tiers-url";

export function ModelOptions({ result }: { result: LineResult }) {
  const { options } = result;

  return (
    <div>
      <h3 className="font-semibold">
        {options.length === 1
          ? "The only model that meets your requirement"
          : `Top ${options.length} models that meet your requirement`}
      </h3>
      <p className="mt-1 text-sm text-muted">
        Cost of sending all of this workload to one model, with caching and
        batch prices where they help. {explainCheaperOption(result)}
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <Option key={option.model.id} option={option} />
        ))}
      </ul>
    </div>
  );
}

function Option({ option }: { option: ModelOption }) {
  const { model, isCurrent, isRecommended } = option;
  const badges = [
    isRecommended && "Recommended",
    isCurrent && "Your current model",
  ].filter(Boolean);

  return (
    <li
      className={`flex flex-col gap-3 rounded-lg border p-4 ${isRecommended ? "border-accent" : "border-line"}`}
    >
      <div>
        <h4 className="font-semibold">{model.name}</h4>
        <p className="text-sm text-muted">{PROVIDERS[model.provider]}</p>
        {badges.length > 0 && (
          <p className="text-sm font-medium text-accent">{badges.join(", ")}</p>
        )}
      </div>
      <p>
        <span className="text-xl font-semibold">
          {formatMoney(option.monthlyCost)}
        </span>{" "}
        <span className="text-sm text-muted">a month</span>
      </p>
      <dl className="flex flex-col gap-2 text-sm">
        <div>
          <dt className="text-muted">Quality tier</dt>
          <dd>
            <span className="capitalize">{option.tier}</span>{" "}
            <a
              href={TIERS_URL}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Scores
              <span className="sr-only"> behind {model.name}&apos;s tier</span>
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Price per 1M tokens</dt>
          <dd>
            {formatTokenPrice(model.price.input)} in,{" "}
            {formatTokenPrice(model.price.output)} out{" "}
            <a
              href={model.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Source<span className="sr-only"> for {model.name} prices</span>
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Trade-off</dt>
          <dd>{option.tradeOff}</dd>
        </div>
      </dl>
    </li>
  );
}
