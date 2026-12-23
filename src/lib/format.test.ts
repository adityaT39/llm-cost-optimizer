import { describe, expect, it } from "vitest";
import { formatMoney, formatPercent, formatTokenPrice } from "./format";

describe("formatMoney", () => {
  it.each([
    [0, "$0"],
    [0.004, "<$0.01"],
    [7.3, "$7.30"],
    [1749.47, "$1,749"],
  ])("shows %d as %s", (dollars, text) => {
    expect(formatMoney(dollars)).toBe(text);
  });
});

it("keeps every digit of a published token price", () => {
  expect(formatTokenPrice(0.105)).toBe("$0.105");
  expect(formatTokenPrice(2.5)).toBe("$2.50");
});

it("never rounds a saving up to 100%", () => {
  expect(formatPercent(0.996)).toBe("99%");
  expect(formatPercent(0.004)).toBe("under 1%");
});
