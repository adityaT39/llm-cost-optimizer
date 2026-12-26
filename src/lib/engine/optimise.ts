import { getModel } from "../catalog/models";
import {
  CURRENT_MODELS,
  getTier,
  meetsTier,
  type Tier,
  TIERS,
} from "../catalog/tiers";
import type { Model } from "../catalog/types";
import {
  COMMITTED_DISCOUNT,
  EASY_REQUEST_SHARE,
  HIGH_SAVINGS_ABOVE,
  LOW_SAVINGS_BELOW,
  REQUIRED_TIER,
  SMALLEST_SAVING_WORTH_A_CHANGE,
} from "./assumptions";
import { listCost, monthlyCost } from "./cost";
import {
  explainLever,
  explainLine,
  explainTradeOff,
  explainWarnings,
} from "./explain";
import {
  type AppliedLever,
  type Lever,
  LEVERS,
  type LineResult,
  type ModelOption,
  type Report,
  type SavingsLevel,
  type ServingPlan,
  type WorkloadLine,
} from "./types";

interface PricedPlan {
  plan: ServingPlan;
  cost: number;
  levers: Omit<AppliedLever, "reason">[];
}

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

const byLever = (value: (lever: Lever) => number): Record<Lever, number> => ({
  downgrade: value("downgrade"),
  routing: value("routing"),
  caching: value("caching"),
  batch: value("batch"),
});

const unchangedPlan = (model: Model): ServingPlan => ({
  model,
  routing: null,
  caching: false,
  batch: false,
});

/** Current models whose tier for the line's task meets the required one. */
function modelsRatedAtLeast(line: WorkloadLine, requiredTier: Tier): Model[] {
  return CURRENT_MODELS.filter((model) => {
    const tier = getTier(model.id, line.task);
    return tier !== null && meetsTier(tier, requiredTier);
  });
}

/** Every way to route the line's easy requests, starting with not routing at all. */
function routingChoices(line: WorkloadLine): ServingPlan["routing"][] {
  // Work that must stay frontier never goes to a smaller model.
  if (line.requirement === "frontier") return [null];
  const easyShare = EASY_REQUEST_SHARE[line.task];
  return [
    null,
    ...modelsRatedAtLeast(line, "basic").map((model) => ({ model, easyShare })),
  ];
}

/** Every plan for these models, with each mix of routing, caching and batch. */
function possiblePlans(line: WorkloadLine, models: Model[]): ServingPlan[] {
  const onOrOff = [false, true];
  return models.flatMap((model) =>
    routingChoices(line).flatMap((routing) =>
      onOrOff.flatMap((caching) =>
        onOrOff.map((batch) => ({ model, routing, caching, batch })),
      ),
    ),
  );
}

/** Takes one lever's setting from the target plan and leaves the rest alone. */
const applyLever: Record<
  Lever,
  (plan: ServingPlan, target: ServingPlan) => ServingPlan
> = {
  downgrade: (plan, { model }) => ({ ...plan, model }),
  routing: (plan, { routing }) => ({ ...plan, routing }),
  caching: (plan, { caching }) => ({ ...plan, caching }),
  batch: (plan, { batch }) => ({ ...plan, batch }),
};

const usesLever: Record<Lever, (plan: ServingPlan, current: Model) => boolean> =
  {
    downgrade: ({ model }, current) => model.id !== current.id,
    routing: ({ routing }) => routing !== null,
    caching: ({ caching }) => caching,
    batch: ({ batch }) => batch,
  };

const usedLevers = (plan: ServingPlan, currentModel: Model) =>
  LEVERS.filter((lever) => usesLever[lever](plan, currentModel));

/**
 * The levers a plan uses, in the order they are priced. Each inner list is priced
 * as one step and credited to its first lever.
 *
 * A new model can cost more at list price and still win once its caching and batch
 * prices count. The switch only pays because of them, so they are one step.
 */
function pricingSteps(
  line: WorkloadLine,
  currentModel: Model,
  target: ServingPlan,
): Lever[][] {
  const used = usedLevers(target, currentModel);
  const switchSaving =
    listCost(line, currentModel) - listCost(line, target.model);
  if (
    !used.includes("downgrade") ||
    switchSaving >= SMALLEST_SAVING_WORTH_A_CHANGE
  ) {
    return used.map((lever) => [lever]);
  }
  const withSwitch = used.filter((lever) => lever !== "routing");
  return used.includes("routing") ? [withSwitch, ["routing"]] : [withSwitch];
}

/**
 * Splits a plan's saving between its levers, or returns null if any step in it
 * isn't worth taking.
 *
 * Each step is priced on top of the ones before it, so savings never overlap and
 * always add up to the drop in cost. The model comes first because cache and batch
 * prices belong to a model, so savings on a model being replaced aren't real.
 * Routing then decides which requests stay on it. Caching and batch come last
 * because they change the price of whatever traffic is left on each model.
 */
function priceLevers(
  line: WorkloadLine,
  currentModel: Model,
  target: ServingPlan,
): PricedPlan | null {
  let plan = unchangedPlan(currentModel);
  let cost = listCost(line, currentModel);
  const levers: PricedPlan["levers"] = [];

  for (const [lever, ...includes] of pricingSteps(line, currentModel, target)) {
    plan = [lever, ...includes].reduce(
      (current, next) => applyLever[next](current, target),
      plan,
    );
    const nextCost = monthlyCost(line, plan);
    const monthlySavings = cost - nextCost;
    if (monthlySavings < SMALLEST_SAVING_WORTH_A_CHANGE) return null;
    levers.push({ lever, includes, monthlySavings });
    cost = nextCost;
  }
  return { plan, cost, levers };
}

/** Lower is better. Decides between plans that cost practically the same. */
function disruption(
  line: WorkloadLine,
  currentModel: Model,
  { plan }: PricedPlan,
): number[] {
  const tier = getTier(plan.model.id, line.task);
  const newProviders = new Set(
    [plan.model, ...(plan.routing ? [plan.routing.model] : [])]
      .map(({ provider }) => provider)
      .filter((provider) => provider !== currentModel.provider),
  );
  return [
    plan.model.id === currentModel.id ? 0 : 1,
    newProviders.size,
    tier ? TIERS.indexOf(tier) : 0,
    usedLevers(plan, currentModel).length,
  ];
}

function compareInOrder(a: number[], b: number[]): number {
  const firstDifference = a.findIndex((value, index) => value !== b[index]);
  return firstDifference === -1 ? 0 : a[firstDifference] - b[firstDifference];
}

/**
 * Finds the plan with the lowest final cost. Comparing finished plans matters:
 * the cheapest model at list price can lose once caching and batch are counted.
 */
function bestPlan(line: WorkloadLine, currentModel: Model): PricedPlan {
  const candidates = [
    currentModel,
    ...modelsRatedAtLeast(line, REQUIRED_TIER[line.requirement]).filter(
      (model) => model.id !== currentModel.id,
    ),
  ];
  const plans = possiblePlans(line, candidates)
    .map((plan) => priceLevers(line, currentModel, plan))
    .filter((plan) => plan !== null);

  const lowestCost = Math.min(...plans.map(({ cost }) => cost));
  const [best] = plans
    .filter(({ cost }) => cost - lowestCost < SMALLEST_SAVING_WORTH_A_CHANGE)
    .sort(
      (a, b) =>
        compareInOrder(
          disruption(line, currentModel, a),
          disruption(line, currentModel, b),
        ) || a.cost - b.cost,
    );
  return best;
}

/** The most one lever could save if it were the only change, if that is worth doing. */
function savingOnItsOwn(line: WorkloadLine, currentModel: Model, lever: Lever) {
  const unchanged = unchangedPlan(currentModel);
  const models =
    lever === "downgrade"
      ? modelsRatedAtLeast(line, REQUIRED_TIER[line.requirement])
      : [currentModel];
  const costs = possiblePlans(line, models).map((target) =>
    monthlyCost(line, applyLever[lever](unchanged, target)),
  );
  const saving = listCost(line, currentModel) - Math.min(...costs);
  return saving < SMALLEST_SAVING_WORTH_A_CHANGE ? 0 : saving;
}

/** The recommended model first, then the cheapest alternatives. */
function modelOptions(
  line: WorkloadLine,
  currentModel: Model,
  recommended: Model,
): ModelOption[] {
  // Skips levers too small to use, as the recommended plan does, so both show
  // the same price for the same model.
  const costWithCachingAndBatch = (model: Model) =>
    Math.min(
      ...[false, true]
        .flatMap((caching) =>
          [false, true].map((batch) =>
            priceLevers(line, model, {
              model,
              routing: null,
              caching,
              batch,
            }),
          ),
        )
        .flatMap((plan) => (plan ? [plan.cost] : [])),
    );

  return modelsRatedAtLeast(line, REQUIRED_TIER[line.requirement])
    .map((model) => ({
      model,
      tier: getTier(model.id, line.task),
      listMonthlyCost: listCost(line, model),
      monthlyCost: costWithCachingAndBatch(model),
      isCurrent: model.id === currentModel.id,
      isRecommended: model.id === recommended.id,
      tradeOff: explainTradeOff(line, currentModel, model),
    }))
    .sort(
      (a, b) =>
        Number(b.isRecommended) - Number(a.isRecommended) ||
        a.monthlyCost - b.monthlyCost,
    )
    .slice(0, 3);
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const currentModel = getModel(line.modelId);
  const currentMonthlyCost = listCost(line, currentModel);
  const { plan, cost, levers: pricedLevers } = bestPlan(line, currentModel);
  const levers = pricedLevers.map((lever) => ({
    ...lever,
    reason: explainLever(lever, line, plan),
  }));
  const options = modelOptions(line, currentModel, plan.model);
  const warnings = explainWarnings(line, currentModel, plan, options);

  return {
    line,
    currentModel,
    currentMonthlyCost,
    optimisedMonthlyCost: cost,
    monthlySavings: currentMonthlyCost - cost,
    plan,
    levers,
    savingsOnItsOwn: byLever((lever) =>
      savingOnItsOwn(line, currentModel, lever),
    ),
    options,
    reason: explainLine(currentModel, levers, warnings.length > 0),
    warnings,
  };
}

function savingsLevel(monthlySavings: number): SavingsLevel {
  if (monthlySavings < LOW_SAVINGS_BELOW) return "low";
  return monthlySavings > HIGH_SAVINGS_ABOVE ? "high" : "medium";
}

export function optimise(workload: WorkloadLine[]): Report {
  const lines = workload.map(optimiseLine);
  const currentMonthlyCost = sum(lines.map((line) => line.currentMonthlyCost));
  const optimisedMonthlyCost = sum(
    lines.map((line) => line.optimisedMonthlyCost),
  );
  const monthlySavings = currentMonthlyCost - optimisedMonthlyCost;

  return {
    lines,
    currentMonthlyCost,
    optimisedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsByLever: byLever((name) =>
      sum(
        lines
          .flatMap(({ levers }) => levers)
          .filter(({ lever }) => lever === name)
          .map((lever) => lever.monthlySavings),
      ),
    ),
    savingsOnItsOwn: byLever((lever) =>
      sum(lines.map((line) => line.savingsOnItsOwn[lever])),
    ),
    committedCapacityMonthlySavings: optimisedMonthlyCost * COMMITTED_DISCOUNT,
    savingsLevel: savingsLevel(monthlySavings),
  };
}
