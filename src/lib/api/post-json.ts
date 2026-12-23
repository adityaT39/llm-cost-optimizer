import type { z } from "zod";

/**
 * Posts to our own API from the browser. A timeout, a lost connection or an
 * answer that breaks the schema all become a "failed" result.
 */
export async function postJson<Result>(
  path: string,
  body: unknown,
  resultSchema: z.ZodType<Result>,
  timeoutMs: number,
): Promise<Result | { ok: false; failure: "failed" }> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return resultSchema.parse(await response.json());
  } catch {
    return { ok: false, failure: "failed" };
  }
}
