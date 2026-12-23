import { beforeEach, expect, it, vi } from "vitest";
import { LIMITS } from "@/lib/limits/limits";
import { loadWorkload } from "@/lib/reports/load-workload";
import { POST } from "./route";

const WORKLOAD = [
  {
    modelId: "gpt-4.1",
    requestsPerMonth: 40_000,
    inputTokens: 2000,
    outputTokens: 300,
    task: "chat",
    requirement: "good-enough",
    repeatedPrefixShare: 0.7,
    canWaitShare: 0,
  },
];

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => {});
});

const send = (body: unknown, visitor = "203.0.113.1") =>
  POST(
    new Request("http://localhost/api/reports", {
      method: "POST",
      headers: { "x-forwarded-for": visitor },
      body: JSON.stringify(body),
    }),
  );

it("saves a report that its link can load", async () => {
  const { reportPath } = await (await send({ workload: WORKLOAD })).json();
  expect(await loadWorkload(reportPath.replace("/r/", ""))).toEqual(WORKLOAD);
});

it("rejects a workload that breaks the rules", async () => {
  const response = await send({
    workload: [{ ...WORKLOAD[0], task: "magic" }],
  });
  expect(response.status).toBe(400);
});

it("stops one visitor at the hourly limit, but not other visitors", async () => {
  for (let link = 0; link < LIMITS.reportsPerVisitor.max; link++) {
    expect((await send({ workload: WORKLOAD })).status).toBe(200);
  }

  const blocked = await send({ workload: WORKLOAD });
  expect(blocked.status).toBe(429);
  expect(await blocked.json()).toEqual({ ok: false, failure: "limited" });
  expect((await send({ workload: WORKLOAD }, "203.0.113.2")).status).toBe(200);
});

it.each(["", "short", "../../etc/passwd", "a".repeat(17), "' or 1=1 --aaaaa"])(
  "finds nothing for the ID %j",
  async (id) => {
    expect(await loadWorkload(id)).toBeNull();
  },
);
