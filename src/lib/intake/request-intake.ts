import { z } from "zod";
import { savedLinesSchema } from "../workload/storage";
import {
  INTAKE_FAILURES,
  type IntakeRequest,
  type IntakeResult,
} from "./contract";

/** Longer than the server's own limit, so its answer normally arrives first. */
const TIMEOUT_MS = 15_000;

const resultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), lines: savedLinesSchema }),
  z.object({ ok: z.literal(false), failure: z.enum(INTAKE_FAILURES) }),
]) satisfies z.ZodType<IntakeResult>;

/** Calls the server from the browser. Any problem becomes a "failed" result. */
export async function requestIntake(
  description: string,
): Promise<IntakeResult> {
  try {
    const response = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description } satisfies IntakeRequest),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return resultSchema.parse(await response.json());
  } catch {
    return { ok: false, failure: "failed" };
  }
}
