import { describe, expect, it } from "vitest";
import { MODELS } from "../catalog/models";
import { getTier, TASKS, type TaskType } from "../catalog/tiers";
import { cacheHitRate } from "./cost";
import { describePlan, explainCheaperOption } from "./explain";
import { optimise, optimiseLine } from "./optimise";
import type { WorkloadLine } from "./types";

/**
 * 100,000 requests of 2,000 input and 500 output tokens are 200M input and 50M
 * output tokens a month. Expected values below are worked out by hand from that.
 */
function lineWith(changes: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    modelId: "claude-sonnet-5.6",
    requestsPerMonth: 100_000,
    inputTokens: 2000,
    outputTokens: 500,
    task: "chat",
    // Sonnet is the cheapest frontier chat model, so no other lever interferes.
    requirement: "frontier",
    repeatedPrefixShare: 0,
    canWaitShare: 0,
    ...changes,
  };
}

const leverNames = (line: WorkloadLine) =>
  optimiseLine(line).levers.map(({ lever }) => lever);

describe("current cost", () => {
  it("multiplies tokens by the published prices", () => {
    // 200M x $2 + 50M x $10 = $400 + $500
    expect(optimiseLine(lineWith()).currentMonthlyCost).toBeCloseTo(900);
  });
});

describe("model downgrade", () => {
  it("picks the cheapest model that meets the requirement", () => {
    const result = optimiseLine(
      lineWith({ modelId: "gpt-6.3-astra", requirement: "good-enough" }),
    );

    // Astra: 200M x $8 + 50M x $40 = $3,600. Nano: 200M x $0.105 + 50M x $0.30 = $36.
    expect(result.plan.model.id).toBe("mistral-5-nano");
    expect(result.levers[0].monthlySavings).toBeCloseTo(3564);
  });

  it("compares models on their final cost, not their list price", () => {
    // Neon's list price is lower, but it can't cache a prefix this short.
    const result = optimiseLine(
      lineWith({
        modelId: "claude-opus-5.6",
        requestsPerMonth: 1_000_000,
        inputTokens: 3500,
        outputTokens: 20,
        task: "rag",
        repeatedPrefixShare: 0.95,
      }),
    );

    // 3,325M cached at $0.20 + 175M x $4 + 20M x $20 = $1,765.
    expect(result.plan.model.id).toBe("claude-opus-5.6");
    expect(result.optimisedMonthlyCost).toBeCloseTo(1765, 0);
    expect(leverNames(result.line)).toEqual(["caching"]);
  });

  it("moves to a model with a higher list price if its caching makes it cheaper", () => {
    const { levers, options, optimisedMonthlyCost, plan } = optimiseLine(
      lineWith({
        modelId: "gemini-4-neon",
        requestsPerMonth: 1_000_000,
        inputTokens: 3000,
        outputTokens: 400,
        task: "rag",
        repeatedPrefixShare: 0.95,
      }),
    );

    // Neon: 3,000M x $3 + 400M x $15 = $15,000, and it can't cache a prefix this short.
    // Opus: 2,850M cached at $0.20 + 150M x $4 + 400M x $20 = $9,170.
    expect(plan.model.id).toBe("claude-opus-5.6");
    expect(optimisedMonthlyCost).toBeCloseTo(9170, 0);
    expect(options[0].monthlyCost).toBeCloseTo(optimisedMonthlyCost);
    expect(levers).toHaveLength(1);
    expect(levers[0]).toMatchObject({
      lever: "downgrade",
      includes: ["caching"],
      reason: expect.stringContaining("once you cache the repeated input"),
    });
  });

  it("stays with the same provider when two models cost the same", () => {
    // Sonnet 5.6 and GPT-6.2 Sol have identical prices and coding tiers.
    const options = { task: "coding", modelId: "claude-fable-5.2" } as const;

    expect(optimiseLine(lineWith(options)).plan.model.id).toBe(
      "claude-sonnet-5.6",
    );
  });

  it("suggests nothing for savings too small to be worth a change", () => {
    const line = lineWith({
      modelId: "gpt-6-luna",
      requirement: "cheapest",
      requestsPerMonth: 100,
    });

    expect(leverNames(line)).toEqual([]);
  });

  it("only moves frontier work to another frontier model", () => {
    const result = optimiseLine(lineWith({ modelId: "gpt-6.3-astra" }));

    expect(result.plan.model.id).toBe("claude-sonnet-5.6");
    expect(getTier(result.plan.model.id, "chat")).toBe("frontier");
  });

  it("never recommends a model that costs more", () => {
    // No frontier model costs less than Luna, so there is nothing cheaper to move to.
    const result = optimiseLine(
      lineWith({
        modelId: "gpt-6-luna",
        requirement: "frontier",
      }),
    );

    expect(result.levers).toEqual([]);
    expect(result.monthlySavings).toBe(0);
    // Luna misses the requirement, so "Keep" would be bad advice.
    expect(result.reason).toMatch(/another reason to move/);
  });
});

describe("prompt caching", () => {
  it("prices repeated input at the cached rate", () => {
    // Half of 200M input tokens drop from $2 to $0.10 per million: 100 x $1.90.
    const { levers } = optimiseLine(lineWith({ repeatedPrefixShare: 0.5 }));

    expect(levers).toHaveLength(1);
    expect(levers[0].lever).toBe("caching");
    expect(levers[0].monthlySavings).toBeCloseTo(190, 1);
  });

  it("finds no saving when requests are too rare to keep the cache warm", () => {
    const line = lineWith({ requestsPerMonth: 100, repeatedPrefixShare: 0.5 });

    expect(leverNames(line)).toEqual([]);
  });

  it("ignores prefixes below the provider's minimum length", () => {
    // 20% of 2,000 is 400 tokens. Claude caches from 512.
    expect(leverNames(lineWith({ repeatedPrefixShare: 0.2 }))).toEqual([]);
  });

  it("estimates the hit rate from traffic", () => {
    // 43,800 minutes in a month, so 8,760 requests average one per 5 minutes.
    expect(cacheHitRate(8760, 5)).toBeCloseTo(1 - 1 / Math.E);
    expect(cacheHitRate(0, 5)).toBe(0);
  });
});

describe("batch pricing", () => {
  it("halves the price of the requests that can wait", () => {
    // 40% of $900 at half price saves $180.
    const { levers } = optimiseLine(lineWith({ canWaitShare: 0.4 }));

    expect(levers).toHaveLength(1);
    expect(levers[0].lever).toBe("batch");
    expect(levers[0].monthlySavings).toBeCloseTo(180);
  });

  it("does not route to a model that would lose the batch discount", () => {
    const result = optimiseLine(
      lineWith({
        modelId: "mistral-5-nano",
        requestsPerMonth: 1_000_000,
        inputTokens: 100,
        outputTokens: 2000,
        task: "extraction",
        requirement: "good-enough",
        canWaitShare: 1,
      }),
    );

    // Half of 100M x $0.105 + 2,000M x $0.30 = $305.25.
    expect(leverNames(result.line)).toEqual(["batch"]);
    expect(result.optimisedMonthlyCost).toBeCloseTo(305.25);
  });

  it("finds no saving where the provider has no batch discount", () => {
    const result = optimiseLine(
      lineWith({ modelId: "muse-spark-open", canWaitShare: 1 }),
    );

    expect(result.savingsOnItsOwn.batch).toBe(0);
  });
});

describe("routing", () => {
  const agenticLine = lineWith({
    modelId: "gpt-6.3-astra",
    task: "agentic",
    requirement: "good-enough",
    requestsPerMonth: 1_000_000,
    inputTokens: 20_000,
    outputTokens: 100,
  });

  it("moves the easy share to a cheaper model and keeps the rest", () => {
    const result = optimiseLine(agenticLine);

    // Nano: 20,000M x $0.105 + 100M x $0.30 = $2,130.
    // Luna: 20,000M x $0.10 + 100M x $0.50 = $2,050. 20% of the $80 gap is $16.
    expect(result.plan.model.id).toBe("mistral-5-nano");
    expect(result.plan.routing?.model.id).toBe("gpt-6-luna");
    expect(result.levers[1].monthlySavings).toBeCloseTo(16);
  });

  it("shows what routing would save while keeping the current model", () => {
    const result = optimiseLine(
      lineWith({ modelId: "gpt-6.3-astra", requirement: "good-enough" }),
    );

    // Half of the $3,600 moves to a model that costs $36: 0.5 x $3,564.
    expect(result.savingsOnItsOwn.routing).toBeCloseTo(1782);
  });

  it("leaves work that must stay frontier alone", () => {
    const result = optimiseLine({ ...agenticLine, requirement: "frontier" });

    expect(result.plan.routing).toBeNull();
    expect(result.savingsOnItsOwn.routing).toBe(0);
  });
});

describe("combined levers", () => {
  const everyLever = lineWith({
    modelId: "gpt-6.3-astra",
    requirement: "good-enough",
    repeatedPrefixShare: 0.6,
    canWaitShare: 0.5,
  });

  it("does not double-count savings", () => {
    const result = optimiseLine(everyLever);
    const applied = result.levers.map(({ monthlySavings }) => monthlySavings);
    const total = applied.reduce((sum, saving) => sum + saving, 0);
    const naiveTotal = Object.values(result.savingsOnItsOwn).reduce(
      (sum, saving) => sum + saving,
      0,
    );

    // Adding up each lever on its own would claim to save more than the whole bill.
    expect(naiveTotal).toBeGreaterThan(result.currentMonthlyCost);
    // The applied savings add up to exactly the drop in cost.
    expect(total).toBeCloseTo(
      result.currentMonthlyCost - result.optimisedMonthlyCost,
    );
    expect(result.optimisedMonthlyCost).toBeGreaterThan(0);
  });

  it("counts caching on the new model, not the one being replaced", () => {
    const result = optimiseLine(everyLever);
    const caching = result.levers.find(({ lever }) => lever === "caching");

    // 120M repeated tokens save about $0.0925 each million on Nano, not $7.60 on Astra.
    expect(caching?.monthlySavings).toBeCloseTo(120 * 0.0925, 1);
    expect(result.savingsOnItsOwn.caching).toBeCloseTo(120 * 7.6, 1);
  });
});

const shares = [0, 0.5, 0.95];
const lines = MODELS.flatMap(({ id: modelId }) =>
  (Object.keys(TASKS) as TaskType[]).flatMap((task) =>
    (["frontier", "good-enough", "cheapest"] as const).flatMap((requirement) =>
      shares.flatMap((share) =>
        [100_000, 1_000_000].map((requestsPerMonth) =>
          lineWith({
            modelId,
            task,
            requirement,
            requestsPerMonth,
            repeatedPrefixShare: share,
            canWaitShare: 1 - share,
          }),
        ),
      ),
    ),
  ),
);

describe("every kind of workload", () => {
  it("saves at least as much as the best single lever, and never adds cost", () => {
    for (const line of lines) {
      const result = optimiseLine(line);
      const bestSingle = Math.max(...Object.values(result.savingsOnItsOwn));

      // Plans within $1 of each other count as a tie.
      expect(result.monthlySavings).toBeGreaterThan(bestSingle - 1);
      expect(result.optimisedMonthlyCost).toBeGreaterThan(0);
      expect(
        result.levers.reduce((sum, lever) => sum + lever.monthlySavings, 0),
      ).toBeCloseTo(result.monthlySavings);
    }
  });
});

describe("model options", () => {
  it("never lists one that beats the recommended plan by more than $1", () => {
    for (const line of lines) {
      const { options, optimisedMonthlyCost } = optimiseLine(line);
      const cheapest = Math.min(
        ...options.map(({ monthlyCost }) => monthlyCost),
      );

      expect(optimisedMonthlyCost).toBeLessThan(cheapest + 1.01);
    }
  });

  it("lists the recommended model and the cheapest alternatives", () => {
    const { options } = optimiseLine(lineWith({ modelId: "gpt-6.3-astra" }));

    expect(options.map(({ model }) => model.id)).toEqual([
      "claude-sonnet-5.6",
      "gemini-4-neon",
      "claude-opus-5.6",
    ]);
    expect(options.every(({ tier }) => tier === "frontier")).toBe(true);
  });

  it("shows one price for the recommended model, on its card and in the plan", () => {
    // Caching would save about $0.08 here, too little for the plan to use.
    const { optimisedMonthlyCost, options, plan } = optimiseLine(
      lineWith({
        modelId: "gpt-6.3-astra",
        requirement: "good-enough",
        requestsPerMonth: 2000,
        inputTokens: 3000,
        outputTokens: 400,
        repeatedPrefixShare: 0.7,
      }),
    );

    expect(plan.routing).toBeNull();
    expect(options[0].isRecommended).toBe(true);
    expect(options[0].monthlyCost).toBeCloseTo(optimisedMonthlyCost, 10);
  });

  it("marks the current model", () => {
    const [cheapest] = optimiseLine(lineWith()).options;

    expect(cheapest.isCurrent).toBe(true);
    expect(cheapest.tradeOff).toBe("Your current model. No change.");
  });
});

describe("report", () => {
  it("adds up its lines", () => {
    const report = optimise([
      lineWith({ canWaitShare: 0.4 }),
      lineWith({ repeatedPrefixShare: 0.5 }),
    ]);

    expect(report.currentMonthlyCost).toBeCloseTo(1800);
    expect(report.savingsByLever.batch).toBeCloseTo(180);
    expect(report.savingsByLever.caching).toBeCloseTo(190, 1);
    expect(report.monthlySavings).toBeCloseTo(370, 1);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12);
  });

  it("keeps Meterline's 20% out of the optimised total", () => {
    const report = optimise([lineWith({ canWaitShare: 0.4 })]);

    expect(report.optimisedMonthlyCost).toBeCloseTo(720);
    expect(report.committedCapacityMonthlySavings).toBeCloseTo(144);
  });

  it.each([
    { requests: 10_000, savings: 18, level: "low" },
    { requests: 100_000, savings: 180, level: "medium" },
    { requests: 1_000_000, savings: 1800, level: "high" },
  ])("rates $$savings a month as $level", ({ requests, savings, level }) => {
    const report = optimise([
      lineWith({ requestsPerMonth: requests, canWaitShare: 0.4 }),
    ]);

    expect(report.monthlySavings).toBeCloseTo(savings);
    expect(report.savingsLevel).toBe(level);
  });

  it("handles an empty workload", () => {
    expect(optimise([]).monthlySavings).toBe(0);
  });
});

describe("describePlan", () => {
  const describeLine = (line: WorkloadLine) => {
    const { plan, currentModel } = optimiseLine(line);
    return describePlan(plan, currentModel);
  };

  it("says to keep the model when nothing would save money", () => {
    expect(describeLine(lineWith())).toBe("Keep Claude Sonnet 5.6");
  });

  it("lists every change", () => {
    expect(
      describeLine(lineWith({ repeatedPrefixShare: 0.6, canWaitShare: 0.5 })),
    ).toBe(
      "Cache the repeated input and use batch prices for work that can wait",
    );
  });
});

describe("explainCheaperOption", () => {
  it("explains a tie that went to the smaller change", () => {
    // At batch prices Haiku costs $7.50 and Mistral 5 Nano $7.20.
    const result = optimiseLine(
      lineWith({
        requestsPerMonth: 200_000,
        inputTokens: 600,
        outputTokens: 30,
        task: "extraction",
        requirement: "cheapest",
        canWaitShare: 1,
      }),
    );

    expect(result.plan.model.id).toBe("claude-haiku-5.5");
    expect(explainCheaperOption(result)).toContain("costs $0.30 a month less");
  });

  it("says nothing when the recommended model is the cheapest option", () => {
    expect(explainCheaperOption(optimiseLine(lineWith()))).toBeNull();
  });
});

describe("warnings about keeping the current model", () => {
  it("says when the model is rated below the quality asked for", () => {
    const { plan, warnings } = optimiseLine(
      lineWith({
        modelId: "gpt-6.2-sol",
        requestsPerMonth: 2_000_000,
        inputTokens: 8000,
        outputTokens: 800,
      }),
    );

    expect(plan.model.id).toBe("gpt-6.2-sol");
    expect(warnings).toEqual([
      expect.stringMatching(/rate GPT-6.2 Sol strong.*below the quality/),
    ]);
  });

  it("says when the model is about to shut down", () => {
    const { plan, currentModel, reason, warnings } = optimiseLine(
      lineWith({
        modelId: "gpt-4.1",
        requestsPerMonth: 1,
        inputTokens: 1,
        outputTokens: 1,
      }),
    );

    expect(plan.model.id).toBe("gpt-4.1");
    expect(warnings[0]).toContain("shuts down on 14 January 2027");
    expect(describePlan(plan, currentModel)).toBe(
      "Plan your move from GPT-4.1",
    );
    expect(reason).not.toContain("Keep");
  });

  it("stays quiet when the model meets the requirement", () => {
    expect(optimiseLine(lineWith()).warnings).toEqual([]);
  });
});

it("breaks a tie by adding as few new providers as possible", () => {
  const { plan } = optimiseLine(
    lineWith({
      modelId: "gemini-4-carbon",
      requestsPerMonth: 3000,
      inputTokens: 2000,
      outputTokens: 300,
      requirement: "cheapest",
      repeatedPrefixShare: 0.9,
      canWaitShare: 1,
    }),
  );

  expect(plan.routing).toBeNull();
});
