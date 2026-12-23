import { getTier, meetsTier, TASKS } from "../catalog/tiers";
import { type Model, PROVIDERS } from "../catalog/types";
import { REQUIRED_TIER } from "./assumptions";
import type { AppliedLever, Lever, ServingPlan, WorkloadLine } from "./types";

const percent = (share: number) => `${Math.round(share * 100)}%`;

const taskName = (line: WorkloadLine) =>
  // Keeps acronyms such as "RAG" in capitals.
  TASKS[line.task].replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());

/** One sentence on what a lever changes in the recommended plan, and why it saves money. */
export function explainLever(
  lever: Lever,
  line: WorkloadLine,
  { model, routing }: ServingPlan,
): string {
  switch (lever) {
    case "downgrade":
      return `${model.name} is rated ${getTier(model.id, line.task)} for ${taskName(line)}, which meets your requirement at a lower price.`;
    case "routing":
      return `We assume ${percent(routing?.easyShare ?? 0)} of these requests are easy enough for ${routing?.model.name}, while the rest stay on ${model.name}.`;
    case "caching":
      return `${percent(line.repeatedPrefixShare)} of your input repeats, and cached input costs less than sending it again.`;
    case "batch":
      return explainBatch(line, [model, ...(routing ? [routing.model] : [])]);
  }
}

function explainBatch(line: WorkloadLine, models: Model[]): string {
  const discounted = models.filter((model) => model.batch);
  const requests =
    discounted.length === models.length
      ? "these requests"
      : `the requests on ${discounted.map(({ name }) => name).join(" and ")}`;
  const usesOffPeak = discounted.some(
    ({ provider }) => provider === "deepseek",
  );
  return `${percent(line.canWaitShare)} of ${requests} can wait up to 24 hours, so they can use ${usesOffPeak ? "batch or off-peak" : "batch"} prices.`;
}

/** The reason for the change that saves the most, or why nothing should change. */
export function explainLine(
  line: WorkloadLine,
  currentModel: Model,
  levers: AppliedLever[],
): string {
  if (levers.length === 0) {
    const tier = getTier(currentModel.id, line.task);
    return tier && meetsTier(tier, REQUIRED_TIER[line.requirement])
      ? `${currentModel.name} is already the cheapest way we know to do this work at the quality you need.`
      : `${currentModel.name} costs less than every model we rate well enough for this work, so switching would not save money.`;
  }
  return levers.reduce((best, lever) =>
    lever.monthlySavings > best.monthlySavings ? lever : best,
  ).reason;
}

/** What the user gives up, or has to do, to use this model. */
export function explainTradeOff(
  line: WorkloadLine,
  currentModel: Model,
  option: Model,
): string {
  if (option.id === currentModel.id) return "Your current model. No change.";

  const optionTier = getTier(option.id, line.task);
  const currentTier = getTier(currentModel.id, line.task);
  const quality =
    currentTier === null
      ? `Rated ${optionTier}. Your current model has no rating to compare.`
      : currentTier === optionTier
        ? `Same ${optionTier} rating as your current model.`
        : `Rated ${optionTier}, while your current model is ${currentTier}.`;
  const effort =
    option.provider === currentModel.provider
      ? "Same provider, so only the model name and prompts need testing."
      : `Means adding ${PROVIDERS[option.provider]} as a provider and retesting your prompts.`;
  return `${quality} ${effort}`;
}
