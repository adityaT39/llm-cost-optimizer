import { formatDate, formatMoney } from "../format";
import { getTier, meetsTier, TASKS } from "../catalog/tiers";
import { type Model, PROVIDERS } from "../catalog/types";
import { REQUIRED_TIER, SMALLEST_SAVING_WORTH_A_CHANGE } from "./assumptions";
import type {
  AppliedLever,
  Lever,
  LineResult,
  ModelOption,
  ServingPlan,
  WorkloadLine,
} from "./types";

/** Shows the share as typed, such as 0.4%, without floating-point noise. */
const percent = (share: number) => `${Number((share * 100).toFixed(2))}%`;

const taskName = (line: WorkloadLine) =>
  // Keeps acronyms such as "RAG" in capitals.
  TASKS[line.task].replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());

const STEPS = {
  caching: "cache the repeated input",
  batch: "use batch prices for work that can wait",
};

const joinSteps = (levers: Lever[]) =>
  new Intl.ListFormat("en-US").format(
    levers.flatMap((lever) =>
      lever === "caching" || lever === "batch" ? [STEPS[lever]] : [],
    ),
  );

/** The recommended change in a few words, such as "Switch to X and use batch prices". */
export function describePlan(
  { model, routing, caching, batch }: ServingPlan,
  currentModel: Model,
): string {
  const steps = [
    model.id !== currentModel.id && `switch to ${model.name}`,
    routing && `send easy requests to ${routing.model.name}`,
    caching && STEPS.caching,
    batch && STEPS.batch,
  ].filter((step) => typeof step === "string");
  if (steps.length === 0) {
    return currentModel.shutsDownOn
      ? `Plan your move from ${currentModel.name}`
      : `Keep ${currentModel.name}`;
  }

  const sentence = new Intl.ListFormat("en-US").format(steps);
  return sentence[0].toUpperCase() + sentence.slice(1);
}

/** One sentence on what a lever changes in the recommended plan, and why it saves money. */
export function explainLever(
  { lever, includes }: Pick<AppliedLever, "lever" | "includes">,
  line: WorkloadLine,
  { model, routing }: ServingPlan,
): string {
  switch (lever) {
    case "downgrade": {
      const rating = `${model.name} is rated ${getTier(model.id, line.task)} for ${taskName(line)}, which meets your requirement`;
      return includes.length === 0
        ? `${rating} at a lower price.`
        : `${rating}. Its list price saves you nothing, but it costs less once you ${joinSteps(includes)}.`;
    }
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
  currentModel: Model,
  levers: AppliedLever[],
  hasWarnings: boolean,
): string {
  if (levers.length === 0) {
    const noSaving = `No single change to this workload would save ${formatMoney(SMALLEST_SAVING_WORTH_A_CHANGE)} or more a month`;
    return hasWarnings
      ? `${noSaving}, but there is another reason to move.`
      : `Keep ${currentModel.name}. ${noSaving}.`;
  }
  return levers.reduce((best, lever) =>
    lever.monthlySavings > best.monthlySavings ? lever : best,
  ).reason;
}

/** Why the recommended model isn't the cheapest option listed, or null if it is. */
export function explainCheaperOption({
  options,
  optimisedMonthlyCost,
}: Pick<LineResult, "options" | "optimisedMonthlyCost">): string | null {
  const recommended = options.find(({ isRecommended }) => isRecommended);
  const cheapest = Math.min(...options.map(({ monthlyCost }) => monthlyCost));
  if (!recommended || recommended.monthlyCost <= cheapest) return null;

  return optimisedMonthlyCost <= cheapest
    ? `Another option looks cheaper here, but routing brings the recommended plan down to ${formatMoney(optimisedMonthlyCost)} a month.`
    : `Another option costs ${formatMoney(optimisedMonthlyCost - cheapest)} a month less than our recommendation, which is too little to be worth a bigger change.`;
}

/** Problems with staying on the current model that its price doesn't show. */
export function explainWarnings(
  line: WorkloadLine,
  currentModel: Model,
  plan: ServingPlan,
  options: ModelOption[],
): string[] {
  if (plan.model.id !== currentModel.id) return [];

  const { name, shutsDownOn } = currentModel;
  const tier = getTier(currentModel.id, line.task);
  const required = REQUIRED_TIER[line.requirement];
  const cheapest = options.reduce((best, option) =>
    option.monthlyCost < best.monthlyCost ? option : best,
  );
  const replacement = `${cheapest.model.name} is the cheapest model that does, at ${formatMoney(cheapest.monthlyCost)} a month.`;

  const warnings: string[] = [];
  if (shutsDownOn) {
    warnings.push(
      `${name} shuts down on ${formatDate(shutsDownOn)}, so plan to move before then.`,
    );
  }
  if (tier === null) {
    warnings.push(
      `We have no quality rating for ${name}, so we can't say if it meets your requirement. ${replacement}`,
    );
  } else if (!meetsTier(tier, required)) {
    warnings.push(
      `We rate ${name} ${tier} for ${taskName(line)}, which is below the quality you asked for. ${replacement}`,
    );
  }
  return warnings;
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
