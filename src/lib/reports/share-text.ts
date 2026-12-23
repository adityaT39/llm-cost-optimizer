import type { Report } from "../engine/types";
import { formatMoney } from "../format";

/** The words that go with a shared link, on every platform. */
export function getShareText({ annualSavings }: Report): string {
  return annualSavings > 0
    ? `We could save ${formatMoney(annualSavings)} a year on LLM APIs. What about you?`
    : "We already pay about as little as we can for LLM APIs. Do you?";
}
