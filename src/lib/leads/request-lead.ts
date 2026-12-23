import {
  type LeadRequest,
  type LeadResult,
  leadResultSchema,
} from "./contract";

/** Longer than the server's own limits, so its answer normally arrives first. */
const TIMEOUT_MS = 25_000;

/** Calls the server from the browser. Any problem becomes a "failed" result. */
export async function requestLead(lead: LeadRequest): Promise<LeadResult> {
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return leadResultSchema.parse(await response.json());
  } catch {
    return { ok: false, failure: "failed" };
  }
}
