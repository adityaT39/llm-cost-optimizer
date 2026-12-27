import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/intake/route";
import { parseLine } from "../workload/schema";
import { MAX_DESCRIPTION_LENGTH } from "./contract";
import {
  type ExtractedWorkload,
  OUTPUT_JSON_SCHEMA,
  parseOutput,
} from "./output-schema";
import { SYSTEM_PROMPT } from "./prompt";
import { toLine } from "./to-lines";

// The real limits run against a real database in route.db.test.ts.
vi.mock("@/lib/limits/limits", () => ({ countUse: async () => true }));

/** "A support bot on GPT-4.1, 40k chats a month, 2,000 tokens in and 300 out." */
const SUPPORT_BOT: ExtractedWorkload = {
  modelId: "gpt-4.1",
  task: "chat",
  requirement: null,
  requests: 40_000,
  requestsPer: "month",
  inputTokens: 2000,
  outputTokens: 300,
  repeatedPrefixPercent: null,
  canWaitPercent: 0,
  statedFields: [
    "modelId",
    "task",
    "requestsPerMonth",
    "inputTokens",
    "outputTokens",
  ],
};

const outputWith = (changes: object) =>
  JSON.stringify({ workloads: [{ ...SUPPORT_BOT, ...changes }] });

describe("parseOutput", () => {
  it("accepts output that follows the schema", () => {
    expect(parseOutput(outputWith({}))).toEqual([SUPPORT_BOT]);
  });

  it.each([
    ["text that isn't JSON", "Sure! Here are your workloads:"],
    ["JSON that was cut off", outputWith({}).slice(0, -10)],
    ["a missing field", outputWith({ task: undefined })],
    ["an extra field", outputWith({ monthlyCost: 12 })],
    ["a model that isn't in the catalog", outputWith({ modelId: "gpt-9" })],
    ["a number sent as text", outputWith({ inputTokens: "2000" })],
    ["a negative number", outputWith({ requests: -1 })],
    ["a percentage over 100", outputWith({ canWaitPercent: 150 })],
    [
      "too many workloads",
      JSON.stringify({ workloads: Array(11).fill(SUPPORT_BOT) }),
    ],
  ])("rejects %s", (_, text) => {
    expect(parseOutput(text)).toBeNull();
  });
});

describe("toLine", () => {
  it("marks every value the text didn't state", () => {
    expect(toLine(SUPPORT_BOT)).toEqual({
      modelId: "gpt-4.1",
      requestsPerMonth: "40,000",
      inputTokens: "2,000",
      outputTokens: "300",
      task: "chat",
      requirement: "good-enough",
      repeatedPrefixShare: "0",
      canWaitShare: "0",
      guessed: ["requirement", "repeatedPrefixShare", "canWaitShare"],
    });
  });

  it("marks a missing value as guessed even if the AI claims it was stated", () => {
    const line = toLine({ ...SUPPORT_BOT, inputTokens: null });

    expect(line.inputTokens).toBe("1,500");
    expect(line.guessed).toContain("inputTokens");
  });

  it.each([
    ["hour", "7,300"],
    ["day", "304"],
    ["week", "43"],
    ["month", "10"],
    ["year", "1"],
  ] as const)("turns 10 requests a %s into %s a month", (requestsPer, text) => {
    const line = toLine({ ...SUPPORT_BOT, requests: 10, requestsPer });
    expect(line.requestsPerMonth).toBe(text);
  });

  it("asks the user to check a volume that was converted to a month", () => {
    const line = toLine({
      ...SUPPORT_BOT,
      requests: 200_000,
      requestsPer: "day",
    });

    expect(line.requestsPerMonth).toBe("6,083,333");
    expect(line.guessed).toContain("requestsPerMonth");
  });

  it("leaves unknown models and volumes blank, so the form asks for them", () => {
    const line = toLine({ ...SUPPORT_BOT, modelId: null, requests: null });

    expect(line.guessed).not.toContain("modelId");
    expect(parseLine(line)).toEqual({
      ok: false,
      errors: {
        modelId: expect.any(String),
        requestsPerMonth: expect.any(String),
      },
    });
  });
});

describe("POST /api/intake", () => {
  const gemini = vi.fn<typeof fetch>();
  const log = vi.spyOn(console, "info").mockImplementation(() => {});

  beforeEach(() => {
    vi.stubGlobal("fetch", gemini);
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("DATABASE_URL", "postgres://unused");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    gemini.mockReset();
    log.mockClear();
  });

  const geminiAnswers = (content: string) =>
    gemini.mockResolvedValue(
      Response.json({
        candidates: [{ content: { parts: [{ text: content }] } }],
      }),
    );

  const send = (body: unknown) =>
    POST(
      new Request("http://localhost/api/intake", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    );

  const failureFor = async (body: unknown) => {
    const response = await send(body);
    return [response.status, (await response.json()).failure];
  };

  it("returns form lines for a good answer", async () => {
    geminiAnswers(outputWith({}));

    const response = await send({ description: "A support bot" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      lines: [toLine(SUPPORT_BOT)],
    });
  });

  it("asks for JSON in our schema and caps the length of the answer", async () => {
    geminiAnswers(outputWith({}));
    await send({ description: "A support bot" });

    const body = JSON.parse(gemini.mock.calls[0][1]?.body as string);
    expect(body.generationConfig).toMatchObject({
      responseMimeType: "application/json",
      responseJsonSchema: JSON.parse(JSON.stringify(OUTPUT_JSON_SCHEMA)),
    });
    expect(body.generationConfig.maxOutputTokens).toBeLessThanOrEqual(2000);
  });

  it("says the AI is off, and calls nothing, when there is no key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");

    expect(await failureFor({ description: "A bot" })).toEqual([503, "off"]);
    expect(gemini).not.toHaveBeenCalled();
  });

  it("stays off without a database, because the spend cap needs one", async () => {
    vi.stubEnv("DATABASE_URL", "");

    expect(await failureFor({ description: "A bot" })).toEqual([503, "off"]);
    expect(gemini).not.toHaveBeenCalled();
  });

  it.each([
    ["is empty", { description: "  " }],
    ["is too long", { description: "a".repeat(MAX_DESCRIPTION_LENGTH + 1) }],
    ["is missing", null],
  ])("never calls the AI when the description %s", async (_, body) => {
    expect(await failureFor(body)).toEqual([400, "invalid-description"]);
    expect(gemini).not.toHaveBeenCalled();
  });

  it("reports output that breaks the schema as a failure", async () => {
    geminiAnswers(outputWith({ modelId: "gpt-9" }));
    expect(await failureFor({ description: "A bot" })).toEqual([502, "failed"]);
  });

  it("reports a timeout as a failure", async () => {
    gemini.mockRejectedValue(new DOMException("Timed out", "TimeoutError"));
    expect(await failureFor({ description: "A bot" })).toEqual([502, "failed"]);
  });

  it("reports a used-up rate limit as busy", async () => {
    gemini.mockResolvedValue(new Response("", { status: 429 }));
    expect(await failureFor({ description: "A bot" })).toEqual([429, "busy"]);
  });

  it("reports a blocked answer, which has no text, as a failure", async () => {
    gemini.mockResolvedValue(
      Response.json({ promptFeedback: { blockReason: "SAFETY" } }),
    );
    expect(await failureFor({ description: "A bot" })).toEqual([502, "failed"]);
  });

  it("says so when it finds no workloads", async () => {
    geminiAnswers(JSON.stringify({ workloads: [] }));
    expect(await failureFor({ description: "Hello" })).toEqual([
      422,
      "unclear",
    ]);
  });

  it("logs a request ID but never the description or the key", async () => {
    geminiAnswers(outputWith({}));
    const response = await send({ description: "Ask jo@example.com" });

    const logged = log.mock.calls.flat().join();
    expect(logged).toContain(response.headers.get("X-Request-Id"));
    expect(logged).not.toMatch(/jo@example\.com|test-key/);
  });
});

it("never logs an error that could quote the text or the key", async () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("DATABASE_URL", "postgres://unused");
  vi.stubGlobal("fetch", async () => new Response("secret text from the user"));

  await POST(
    new Request("http://localhost/api/intake", {
      method: "POST",
      body: JSON.stringify({ description: "secret text from the user" }),
    }),
  );

  const logged = log.mock.calls.flat().join();
  expect(logged).toContain("SyntaxError");
  expect(logged).not.toContain("secret");
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  log.mockRestore();
});

it("keeps PROMPTS.md in step with the prompt and schema", () => {
  const doc = readFileSync("PROMPTS.md", "utf8");
  expect(doc).toContain(SYSTEM_PROMPT);
  expect(doc).toContain(JSON.stringify(OUTPUT_JSON_SCHEMA, null, 2));
});
