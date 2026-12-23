import type { CachePrice, Model } from "../catalog/types";
import type { ServingPlan, WorkloadLine } from "./types";

const TOKENS_PER_PRICE_UNIT = 1_000_000;
/** An average month: 365 days / 12. */
const MINUTES_PER_MONTH = (365 / 12) * 24 * 60;

/**
 * Chance that a request finds its prefix still cached. Assumes requests arrive at
 * random through the month and that each use renews the entry, so the chance is
 * that of at least one request in the previous cache lifetime.
 */
export function cacheHitRate(
  requestsPerMonth: number,
  lifetimeMinutes: number,
): number {
  const requestsPerLifetime =
    (requestsPerMonth / MINUTES_PER_MONTH) * lifetimeMinutes;
  return 1 - Math.exp(-requestsPerLifetime);
}

/** Average price per million prefix tokens, counting the misses that refill the cache. */
function cachedPrefixPrice(cache: CachePrice, requestsPerMonth: number) {
  const hitRate = cacheHitRate(requestsPerMonth, cache.lifetimeMinutes);
  return hitRate * cache.read + (1 - hitRate) * cache.write;
}

/** Monthly cost of sending `requests` of this line's requests to one model. */
function costOnModel(
  line: WorkloadLine,
  model: Model,
  requests: number,
  { caching, batch }: Pick<ServingPlan, "caching" | "batch">,
): number {
  const batchPrice = batch ? model.batch : null;
  const batchedRequests = batchPrice ? requests * line.canWaitShare : 0;
  const liveRequests = requests - batchedRequests;

  const prefixTokens = line.inputTokens * line.repeatedPrefixShare;
  const cache =
    caching && model.cache && prefixTokens >= model.cache.minTokens
      ? model.cache
      : null;
  const prefixPrice = cache
    ? cachedPrefixPrice(cache, liveRequests)
    : model.price.input;

  const liveCostPerRequest =
    prefixTokens * prefixPrice +
    (line.inputTokens - prefixTokens) * model.price.input +
    line.outputTokens * model.price.output;

  // Cached reads aren't guaranteed inside a batch, so batched requests never count them.
  const batchCostPerRequest = batchPrice
    ? line.inputTokens * batchPrice.input +
      line.outputTokens * batchPrice.output
    : 0;

  return (
    (liveRequests * liveCostPerRequest +
      batchedRequests * batchCostPerRequest) /
    TOKENS_PER_PRICE_UNIT
  );
}

/** Monthly cost of a line under a plan. Every saving is a difference between two of these. */
export function monthlyCost(line: WorkloadLine, plan: ServingPlan): number {
  const easyShare = plan.routing?.easyShare ?? 0;
  const mainCost = costOnModel(
    line,
    plan.model,
    line.requestsPerMonth * (1 - easyShare),
    plan,
  );
  if (!plan.routing) return mainCost;

  const easyCost = costOnModel(
    line,
    plan.routing.model,
    line.requestsPerMonth * easyShare,
    plan,
  );
  return mainCost + easyCost;
}

/** Monthly cost with every request on one model at list price. */
export function listCost(line: WorkloadLine, model: Model): number {
  return monthlyCost(line, {
    model,
    routing: null,
    caching: false,
    batch: false,
  });
}
