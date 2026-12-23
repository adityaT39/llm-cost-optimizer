import { getModel } from "../catalog/models";
import {
  CURRENT_MODELS,
  getTier,
  meetsTier,
  type Tier,
} from "../catalog/tiers";
import type { Model } from "../catalog/types";
import {
  COMMITTED_DISCOUNT,
  EASY_REQUEST_SHARE,
  HIGH_SAVINGS_ABOVE,
  LOW_SAVINGS_BELOW,
  REQUIRED_TIER,
} from "./assumptions";
import { listCost, monthlyCost } from "./cost";
import { explainLever, explainLine, explainTradeOff } from "./explain";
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

/** Ignores differences that are only floating-point noise. */
const SMALLEST_REAL_SAVING = 1e-6;

/** Models whose tier for the line's task is good enough, cheapest first. */
function eligibleModels(line: WorkloadLine, requiredTier: Tier): Model[] {
  return CURRENT_MODELS.filter((model) => {
    const tier = getTier(model.id, line.task);
    return tier !== null && meetsTier(tier, requiredTier);
  }).sort((a, b) => listCost(line, a) - listCost(line, b));
}

/**
 * Proposes the plan each lever would lead to, or null if it doesn't apply.
 *
 * The order matters. The model comes first because cache and batch prices belong
 * to a model, so savings on a model that is being replaced aren't real. Routing
 * then decides which requests stay on it. Caching and batch come last because
 * they change the price of whatever traffic is left on each model.
 */
const proposals: Record<
  Lever,
  (line: WorkloadLine, plan: ServingPlan) => ServingPlan | null
> = {
  downgrade: (line, plan) => {
    const [cheapest] = eligibleModels(line, REQUIRED_TIER[line.requirement]);
    return cheapest ? { ...plan, model: cheapest } : null;
  },

  routing: (line, plan) => {
    // Work that must stay frontier never goes to a smaller model.
    if (line.requirement === "frontier") return null;
    const [smallModel] = eligibleModels(line, "basic");
    if (!smallModel) return null;
    const easyShare = EASY_REQUEST_SHARE[line.task];
    return { ...plan, routing: { model: smallModel, easyShare } };
  },

  caching: (_line, plan) => ({ ...plan, caching: true }),

  batch: (_line, plan) => ({ ...plan, batch: true }),
};

const byLever = (value: (lever: Lever) => number): Record<Lever, number> => ({
  downgrade: value("downgrade"),
  routing: value("routing"),
  caching: value("caching"),
  batch: value("batch"),
});

function modelOptions(line: WorkloadLine, currentModel: Model): ModelOption[] {
  return eligibleModels(line, REQUIRED_TIER[line.requirement])
    .slice(0, 3)
    .map((model) => ({
      model,
      tier: getTier(model.id, line.task),
      monthlyCost: listCost(line, model),
      isCurrent: model.id === currentModel.id,
      tradeOff: explainTradeOff(line, currentModel, model),
    }));
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const currentModel = getModel(line.modelId);
  const currentMonthlyCost = listCost(line, currentModel);
  const currentPlan: ServingPlan = {
    model: currentModel,
    routing: null,
    caching: false,
    batch: false,
  };

  const savingOnItsOwn = (lever: Lever) => {
    const plan = proposals[lever](line, currentPlan);
    return plan ? Math.max(0, currentMonthlyCost - monthlyCost(line, plan)) : 0;
  };

  let plan = currentPlan;
  let cost = currentMonthlyCost;
  const levers: AppliedLever[] = [];

  // Each lever is priced on top of the ones before it, so savings never overlap.
  for (const lever of LEVERS) {
    const nextPlan = proposals[lever](line, plan);
    if (!nextPlan) continue;
    const nextCost = monthlyCost(line, nextPlan);
    if (cost - nextCost < SMALLEST_REAL_SAVING) continue;

    levers.push({
      lever,
      monthlySavings: cost - nextCost,
      reason: explainLever(lever, line, plan, nextPlan),
    });
    plan = nextPlan;
    cost = nextCost;
  }

  return {
    line,
    currentModel,
    currentMonthlyCost,
    optimisedMonthlyCost: cost,
    monthlySavings: currentMonthlyCost - cost,
    plan,
    levers,
    savingsOnItsOwn: byLever(savingOnItsOwn),
    options: modelOptions(line, currentModel),
    reason: explainLine(line, currentModel, levers),
  };
}

function savingsLevel(monthlySavings: number): SavingsLevel {
  if (monthlySavings < LOW_SAVINGS_BELOW) return "low";
  return monthlySavings > HIGH_SAVINGS_ABOVE ? "high" : "medium";
}

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

export function optimise(workload: WorkloadLine[]): Report {
  const lines = workload.map(optimiseLine);
  const currentMonthlyCost = sum(lines.map((line) => line.currentMonthlyCost));
  const optimisedMonthlyCost = sum(
    lines.map((line) => line.optimisedMonthlyCost),
  );
  const monthlySavings = currentMonthlyCost - optimisedMonthlyCost;

  const savingsFrom = (lever: Lever) =>
    sum(
      lines
        .flatMap((line) => line.levers)
        .filter((applied) => applied.lever === lever)
        .map((applied) => applied.monthlySavings),
    );

  return {
    lines,
    currentMonthlyCost,
    optimisedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsByLever: byLever(savingsFrom),
    committedCapacityMonthlySavings: optimisedMonthlyCost * COMMITTED_DISCOUNT,
    savingsLevel: savingsLevel(monthlySavings),
  };
}
