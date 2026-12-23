/**
 * Starts timing a request and returns the function that answers it. Every answer
 * is logged with the same ID the client receives.
 *
 * `detail` is logged, so it must never hold an email address, a key or anything
 * the user typed.
 */
export function startRequest(event: string) {
  const requestId = crypto.randomUUID();
  const startedAt = performance.now();

  return function respond<
    Result extends { ok: true } | { ok: false; failure: string },
  >(result: Result, status: number, detail: string): Response {
    console.info(
      JSON.stringify({
        event,
        requestId,
        outcome: result.ok ? "ok" : result.failure,
        detail,
        ms: Math.round(performance.now() - startedAt),
      }),
    );
    return Response.json(result, {
      status,
      headers: { "X-Request-Id": requestId, "Cache-Control": "no-store" },
    });
  };
}

/** An error's type is safe to log. Its message can quote what the user typed. */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.name : "unknown error";
}
