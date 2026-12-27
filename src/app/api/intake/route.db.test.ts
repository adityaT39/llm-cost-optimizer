import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { countUse, LIMITS } from "@/lib/limits/limits";
import { POST } from "./route";

const gemini = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", gemini);
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.spyOn(console, "info").mockImplementation(() => {});
  gemini.mockImplementation(async () => new Response("", { status: 500 }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  gemini.mockReset();
});

const send = async (visitor: string) => {
  const response = await POST(
    new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "x-forwarded-for": visitor },
      body: JSON.stringify({ description: "A support bot" }),
    }),
  );
  return [response.status, (await response.json()).failure];
};

it("stops one visitor at the hourly limit, but not other visitors", async () => {
  const { max } = LIMITS.intakePerVisitor;
  for (let call = 0; call < max; call++) await send("203.0.113.1");

  expect(await send("203.0.113.1")).toEqual([429, "limited"]);
  expect(gemini).toHaveBeenCalledTimes(max);
  expect(await send("203.0.113.2")).toEqual([502, "failed"]);
});

it("stops calling the AI once the daily cap is reached", async () => {
  for (let call = 0; call < LIMITS.intakePerDay.max; call++) {
    await countUse("intakePerDay", "everyone");
  }

  expect(await send("203.0.113.1")).toEqual([503, "capped"]);
  expect(gemini).not.toHaveBeenCalled();
});

it("counts failed calls too, because they can still cost money", async () => {
  for (let call = 0; call < LIMITS.intakePerDay.max - 1; call++) {
    await countUse("intakePerDay", "everyone");
  }

  expect(await send("203.0.113.1")).toEqual([502, "failed"]);
  expect(await send("203.0.113.2")).toEqual([503, "capped"]);
});

it("doesn't call the AI when the count can't be read", async () => {
  const limits = await import("@/lib/limits/limits");
  vi.spyOn(limits, "countUse").mockRejectedValue(new Error("database down"));

  expect(await send("203.0.113.1")).toEqual([502, "failed"]);
  expect(gemini).not.toHaveBeenCalled();
});
