import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_BODY_BYTES } from "@/lib/api/read-json";
import { getDatabase } from "@/lib/db/client";
import type { LeadRequest } from "@/lib/leads/contract";
import { LIMITS } from "@/lib/limits/limits";
import { loadWorkload } from "@/lib/reports/load-workload";
import { POST } from "./route";

const LEAD: LeadRequest = {
  kind: "report",
  email: "jo@example.com",
  company: "Example Ltd",
  role: "Engineer",
  spendBand: "$500 to $5,000",
  workload: [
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
  ],
};

const resend = vi.fn<typeof fetch>();
const log = vi.spyOn(console, "info").mockImplementation(() => {});

beforeEach(() => {
  vi.stubGlobal("fetch", resend);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  resend.mockImplementation(async () => Response.json({ id: "1" }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resend.mockReset();
  log.mockClear();
});

function send(data: unknown, visitor = "203.0.113.1") {
  const body = JSON.stringify(data);
  return POST(
    new Request("http://attacker.example/api/leads", {
      method: "POST",
      headers: {
        "x-forwarded-for": visitor,
        "content-length": String(Buffer.byteLength(body)),
      },
      body,
    }),
  );
}

const readAll = async (table: "reports" | "leads") =>
  (await getDatabase().query(`select * from ${table}`)).rows;

const reportIdIn = async (response: Response) =>
  (await response.json()).reportPath.replace("/r/", "");

describe("saving a lead", () => {
  it("stores the contact details and a report anyone can load", async () => {
    const response = await send(LEAD);

    expect(response.status).toBe(200);
    const id = await reportIdIn(response);
    expect(await loadWorkload(id)).toEqual(LEAD.workload);
    expect(await readAll("leads")).toEqual([
      expect.objectContaining({
        report_id: id,
        kind: "report",
        email: "jo@example.com",
        company: "Example Ltd",
        role: "Engineer",
        spend_band: "$500 to $5,000",
      }),
    ]);
  });

  it("keeps contact details out of the report, even if they are sent there", async () => {
    const [line] = LEAD.workload;
    await send({ ...LEAD, workload: [{ ...line, email: "jo@example.com" }] });

    expect(JSON.stringify(await readAll("reports"))).not.toMatch(
      /jo@example|Example Ltd|Engineer|\$500/,
    );
  });

  it("needs only an email address", async () => {
    const { kind, email, workload } = LEAD;
    expect((await send({ kind, email, workload })).status).toBe(200);
  });

  it.each([
    ["a bad email address", { ...LEAD, email: "jo@" }],
    ["a very long company name", { ...LEAD, company: "a".repeat(101) }],
    ["a control character in the company", { ...LEAD, company: "a\u0000b" }],
    ["a huge body", { ...LEAD, padding: "a".repeat(MAX_BODY_BYTES) }],
    ["an unknown role", { ...LEAD, role: "Wizard" }],
    ["no workload", { ...LEAD, workload: [] }],
    [
      "too many workloads",
      { ...LEAD, workload: Array(11).fill(LEAD.workload[0]) },
    ],
    ["no data", null],
  ])("saves nothing for %s", async (_, body) => {
    expect((await send(body)).status).toBe(400);
    expect(await readAll("leads")).toEqual([]);
    expect(resend).not.toHaveBeenCalled();
  });

  it("says saving is off when there is no database", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const response = await send(LEAD);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, failure: "off" });
  });
});

describe("the report email", () => {
  it("links to our own site, whatever host the request names", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "overtoken.example");
    const id = await reportIdIn(await send(LEAD));

    const email = JSON.parse(resend.mock.calls[0][1]?.body as string);
    expect(email.to).toBe("jo@example.com");
    expect(email.subject).toMatch(/save \$[\d,]+ a year/);
    for (const part of [email.text, email.html]) {
      expect(part).toContain(`https://overtoken.example/r/${id}`);
      expect(part).not.toContain("attacker");
    }
  });

  it.each([
    ["sent", 200, { id: "1" }],
    ["restricted", 403, { name: "validation_error" }],
    ["failed", 403, { name: "invalid_api_key" }],
    ["failed", 429, { name: "daily_quota_exceeded" }],
    ["failed", 500, {}],
  ])(
    "reports %s when Resend answers %i, and still saves",
    async (outcome, status, body) => {
      resend.mockResolvedValue(Response.json(body, { status }));
      const response = await send(LEAD);

      expect(await response.json()).toMatchObject({ ok: true, email: outcome });
      expect(await readAll("leads")).toHaveLength(1);
    },
  );

  it("still saves when Resend can't be reached or has no key", async () => {
    resend.mockRejectedValue(new TypeError("network"));
    expect(await (await send(LEAD)).json()).toMatchObject({ email: "failed" });

    vi.stubEnv("RESEND_API_KEY", "");
    expect(await (await send(LEAD)).json()).toMatchObject({ email: "failed" });
  });
});

it("gives the visitor the link even if the email count fails after saving", async () => {
  const limits = await import("@/lib/limits/limits");
  const count = vi
    .spyOn(limits, "countUse")
    .mockResolvedValueOnce(true)
    .mockRejectedValueOnce(new Error("database down"));

  expect(await (await send(LEAD)).json()).toMatchObject({
    ok: true,
    email: "failed",
  });
  expect(resend).not.toHaveBeenCalled();
  count.mockRestore();
});

describe("limits", () => {
  it("stops one visitor at the hourly limit, but not other visitors", async () => {
    const { max } = LIMITS.leadsPerVisitor;
    for (let form = 0; form < max; form++) {
      const email = `jo${form}@example.com`;
      expect((await send({ ...LEAD, email })).status).toBe(200);
    }

    const blocked = await send(LEAD);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ ok: false, failure: "limited" });
    expect(await readAll("leads")).toHaveLength(max);
    expect((await send(LEAD, "203.0.113.2")).status).toBe(200);
  });

  it("stops emailing an address after its daily limit, but still saves", async () => {
    const { max } = LIMITS.emailsPerAddress;
    for (let form = 0; form < max; form++)
      await send(LEAD, `203.0.113.${form}`);

    const response = await send(
      { ...LEAD, email: "JO@example.com" },
      "203.0.113.9",
    );
    expect(await response.json()).toMatchObject({ ok: true, email: "limited" });
    expect(resend).toHaveBeenCalledTimes(max);
  });
});

it("never logs contact details or the key", async () => {
  await send(LEAD);
  await getDatabase().query("alter table leads rename to leads_hidden");
  try {
    expect((await send(LEAD)).status).toBe(500);
  } finally {
    await getDatabase().query("alter table leads_hidden rename to leads");
  }

  const logged = log.mock.calls.flat().join();
  expect(logged).toContain('"outcome":"failed"');
  expect(logged).not.toMatch(/jo@example|Example Ltd|203\.0\.113|test-key/);
});
