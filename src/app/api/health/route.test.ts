import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: async () => {} }));

describe("GET /api/health", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("reports the deployed commit", async () => {
    vi.stubEnv("VERCEL_GIT_COMMIT_SHA", "abc123");
    vi.stubEnv("DATABASE_URL", "");

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "ok",
      commit: "abc123",
      database: "off",
    });
  });
});
