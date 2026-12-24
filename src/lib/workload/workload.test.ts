import { describe, expect, it } from "vitest";
import { EMPTY_LINE, EXAMPLE_WORKLOAD } from "./drafts";
import { type LineDraft, parseLine, parseWorkload } from "./schema";
import { restoreDrafts } from "./storage";

const [VALID_LINE] = EXAMPLE_WORKLOAD;

const errorsWith = (changes: Partial<LineDraft>) => {
  const result = parseLine({ ...VALID_LINE, ...changes });
  return result.ok ? {} : result.errors;
};

describe("parseLine", () => {
  it("turns form text into the numbers and shares the engine needs", () => {
    expect(parseLine(VALID_LINE)).toEqual({
      ok: true,
      line: {
        modelId: "gpt-6.3-astra",
        requestsPerMonth: 40_000,
        inputTokens: 3000,
        outputTokens: 400,
        task: "chat",
        requirement: "good-enough",
        repeatedPrefixShare: 0.7,
        canWaitShare: 0,
      },
    });
  });

  it("explains every missing answer in an empty line", () => {
    expect(parseLine(EMPTY_LINE)).toEqual({
      ok: false,
      errors: {
        modelId: "Choose the model you use today.",
        requestsPerMonth:
          "Enter a whole number from 1 to 1,000,000,000, such as 40,000 or 40k.",
        inputTokens:
          "Enter a whole number from 1 to 100,000, such as 40,000 or 40k.",
        outputTokens:
          "Enter a whole number from 1 to 100,000, such as 40,000 or 40k.",
      },
    });
  });

  it.each([
    "0",
    "-5",
    "1.5",
    "1.000",
    "1,5",
    "0x10",
    "lots",
    "100001",
    "1.000k5",
    "1,000 000",
    "k",
  ])("rejects %s input tokens", (inputTokens) => {
    expect(Object.keys(errorsWith({ inputTokens }))).toEqual(["inputTokens"]);
  });

  it.each([
    ["40k", 40_000],
    ["40 K", 40_000],
    ["1.1k", 1100],
    ["1.5M", 1_500_000],
    ["40 000", 40_000],
    ["40,000", 40_000],
  ])("reads %j requests as %i", (requestsPerMonth, expected) => {
    expect(parseLine({ ...VALID_LINE, requestsPerMonth })).toMatchObject({
      line: { requestsPerMonth: expected },
    });
  });

  it.each(["", "-1", "101", "half"])("rejects %j as a percentage", (text) => {
    expect(errorsWith({ canWaitShare: text })).toEqual({
      canWaitShare: "Enter a percentage from 0 to 100.",
    });
  });

  it.each(["60", "60%", " 60 % "])("reads %j as 60%%", (text) => {
    expect(parseLine({ ...VALID_LINE, canWaitShare: text })).toMatchObject({
      line: { canWaitShare: 0.6 },
    });
  });

  it("rejects a model that isn't in the catalog", () => {
    expect(errorsWith({ modelId: "gpt-2" })).toHaveProperty("modelId");
  });
});

describe("parseWorkload", () => {
  it("returns nothing if any line is incomplete", () => {
    expect(parseWorkload(EXAMPLE_WORKLOAD)).toHaveLength(2);
    expect(parseWorkload([...EXAMPLE_WORKLOAD, EMPTY_LINE])).toBeNull();
    expect(parseWorkload([])).toBeNull();
  });
});

describe("restoreDrafts", () => {
  it("brings back exactly what was saved, even if it is incomplete", () => {
    const drafts = [VALID_LINE, EMPTY_LINE];
    expect(restoreDrafts(JSON.stringify(drafts))).toEqual(drafts);
  });

  it.each([null, "not json", "[]", '[{"modelId":1}]'])(
    "starts a new form when the saved text is %j",
    (saved) => {
      expect(restoreDrafts(saved)).toEqual([EMPTY_LINE]);
    },
  );
});
