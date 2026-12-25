import { expect, it } from "vitest";
import { optimise } from "../engine/optimise";
import type { WorkloadLine } from "../engine/types";
import { getShareText } from "./share-text";

const LINE: WorkloadLine = {
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixShare: 0,
  canWaitShare: 0,
};

it("shares the yearly savings", () => {
  expect(getShareText(optimise([LINE]))).toMatch(/could save \$[\d,]+ a year/);
});

it("boasts about a lean bill only when nothing needs attention", () => {
  const lean = optimise([{ ...LINE, modelId: "mistral-5-nano" }]);
  // No frontier model is cheaper, but GPT-4.1 shuts down in January.
  const shuttingDown = optimise([
    { ...LINE, modelId: "gpt-4.1", requirement: "frontier" },
  ]);

  expect(getShareText(lean)).toContain("as little as we can");
  expect(shuttingDown.monthlySavings).toBe(0);
  expect(getShareText(shuttingDown)).toContain("found no cheaper option");
});
