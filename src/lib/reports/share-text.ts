import type { Report } from "../engine/types";
import { formatMoney } from "../format";

/**
 * True when nothing is cheaper but staying put isn't fine either, such as when a
 * model is about to shut down. Calling that "nothing to cut" would mislead.
 */
export const needsAttention = ({ monthlySavings, lines }: Report): boolean =>
  monthlySavings === 0 && lines.some(({ warnings }) => warnings.length > 0);

/** The words that go with a shared link, on every platform. */
export function getShareText(report: Report): string {
  if (report.annualSavings > 0) {
    return `We could save ${formatMoney(report.annualSavings)} a year on LLM APIs. What about you?`;
  }
  return needsAttention(report)
    ? "We checked our LLM bill and found no cheaper option. What about yours?"
    : "We already pay about as little as we can for LLM APIs. Do you?";
}
