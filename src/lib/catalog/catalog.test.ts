import { describe, expect, it } from "vitest";
import { getModel, MODELS } from "./models";
import { SCORES } from "./scores";
import { renderModelTiers, renderPricingSources } from "./source-files";
import { CURRENT_MODELS, getTier, tierFromScores } from "./tiers";
import { type ProviderId, PROVIDERS } from "./types";

const OFFICIAL_HOSTS: Record<ProviderId, string[]> = {
  openai: ["developers.openai.com"],
  anthropic: ["platform.claude.com"],
  google: ["aistudio.google.com", "ai.google.dev"],
  mistral: ["docs.mistral.ai"],
  deepseek: ["api-docs.deepseek.com"],
  together: ["docs.together.ai"],
};

describe("model prices", () => {
  it.each(MODELS)("$id cites official pages and a date", (model) => {
    const urls = [
      model.sourceUrl,
      model.cache?.sourceUrl,
      model.batch?.sourceUrl,
    ].filter((url) => url !== undefined);

    for (const url of urls) {
      expect(OFFICIAL_HOSTS[model.provider]).toContain(new URL(url).hostname);
    }
    expect(model.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it.each(MODELS)("$id has cache and batch prices that make sense", (model) => {
    expect(model.price.input).toBeGreaterThan(0);
    expect(model.price.output).toBeGreaterThanOrEqual(model.price.input);
    if (model.cache) {
      expect(model.cache.read).toBeLessThan(model.price.input);
      expect(model.cache.write).toBeGreaterThanOrEqual(model.price.input);
    }
    if (model.batch) {
      expect(model.batch.input).toBeLessThan(model.price.input);
      expect(model.batch.output).toBeLessThan(model.price.output);
    }
  });

  it("has unique ids and rejects unknown ones", () => {
    expect(new Set(MODELS.map(({ id }) => id)).size).toBe(MODELS.length);
    expect(() => getModel("not-a-model")).toThrow("Unknown model: not-a-model");
  });

  it("covers a flagship and a smallest model for all six providers", () => {
    for (const provider of Object.keys(PROVIDERS)) {
      const sizes = CURRENT_MODELS.filter(
        (model) => model.provider === provider,
      ).map(({ size }) => size);

      expect(sizes).toContain("flagship");
      expect(sizes).toContain("smallest");
      // DeepSeek sells only two current models.
      if (provider !== "deepseek") expect(sizes).toContain("mid-tier");
    }
  });
});

describe("quality tiers", () => {
  it("has scores for exactly the models that can be recommended", () => {
    expect(Object.keys(SCORES).sort()).toEqual(
      CURRENT_MODELS.map(({ id }) => id).sort(),
    );
  });

  it("gives older models no tier", () => {
    expect(getTier("gpt-4.1", "chat")).toBeNull();
  });

  it("does not let one good benchmark make a small model frontier", () => {
    const scores = { url: "", documentWork: 45, intelligenceIndex: 33 };

    expect(tierFromScores(scores, "extraction")).toBe("strong");
  });

  it("keeps a model without an overall score at basic", () => {
    const scores = { url: "", automationBench: 90 };

    expect(tierFromScores(scores, "agentic")).toBe("basic");
  });

  it("marks a model that fails a task's minimum as unfit", () => {
    const scores = { url: "", automationBench: 7, intelligenceIndex: 60 };

    expect(tierFromScores(scores, "agentic")).toBe("unfit");
  });
});

describe("source files", () => {
  it("PRICING_SOURCES.md matches the prices in the code", async () => {
    await expect(renderPricingSources()).toMatchFileSnapshot(
      "../../../PRICING_SOURCES.md",
    );
  });

  it("MODEL_TIERS.md matches the tiers in the code", async () => {
    await expect(renderModelTiers()).toMatchFileSnapshot(
      "../../../MODEL_TIERS.md",
    );
  });
});
