/** Far more than our largest form needs. */
export const MAX_BODY_BYTES = 20_000;

/**
 * Reads a JSON body, or returns null if it is too large or not JSON. Bodies sent
 * without a length are stopped by Vercel's own limit instead.
 */
export async function readJson(request: Request): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return null;
  return request.json().catch(() => null);
}
