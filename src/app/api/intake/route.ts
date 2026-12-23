import { z } from "zod";
import {
  type IntakeFailure,
  type IntakeRequest,
  type IntakeResult,
  MAX_DESCRIPTION_LENGTH,
} from "@/lib/intake/contract";
import { askGroq, GroqError } from "@/lib/intake/groq";
import { parseOutput } from "@/lib/intake/output-schema";
import { toLine } from "@/lib/intake/to-lines";

const STATUS: Record<IntakeFailure, number> = {
  off: 503,
  "invalid-description": 400,
  busy: 429,
  unclear: 422,
  failed: 502,
};

const requestSchema = z.object({
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
}) satisfies z.ZodType<IntakeRequest>;

async function readDescription(request: Request): Promise<string | null> {
  const body = await request.json().catch(() => null);
  const result = requestSchema.safeParse(body);
  return result.success ? result.data.description : null;
}

/** Only our own messages are safe to log. Others can quote the text or the key. */
function describeError(error: unknown): string {
  if (error instanceof GroqError) return error.message;
  return error instanceof Error ? error.name : "unknown error";
}

async function runIntake(
  description: string,
  apiKey: string,
): Promise<{ result: IntakeResult; detail: string }> {
  const fail = (failure: IntakeFailure, detail: string) => ({
    result: { ok: false as const, failure },
    detail,
  });

  try {
    const workloads = parseOutput(await askGroq(description, apiKey));
    if (!workloads) return fail("failed", "output broke the schema");
    if (workloads.length === 0) return fail("unclear", "no workloads found");
    return {
      result: { ok: true, lines: workloads.map(toLine) },
      detail: `${workloads.length} workloads`,
    };
  } catch (error) {
    const isBusy = error instanceof GroqError && error.status === 429;
    return fail(isBusy ? "busy" : "failed", describeError(error));
  }
}

/** Turns a plain-English description into form lines for the user to review. */
export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startedAt = performance.now();

  const respond = (result: IntakeResult, detail: string) => {
    // Never log the description: people may paste names or secrets into it.
    console.info(
      JSON.stringify({
        event: "intake",
        requestId,
        outcome: result.ok ? "ok" : result.failure,
        detail,
        ms: Math.round(performance.now() - startedAt),
      }),
    );
    return Response.json(result, {
      status: result.ok ? 200 : STATUS[result.failure],
      headers: { "X-Request-Id": requestId, "Cache-Control": "no-store" },
    });
  };

  const description = await readDescription(request);
  if (description === null) {
    return respond(
      { ok: false, failure: "invalid-description" },
      "empty, too long or not JSON",
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return respond({ ok: false, failure: "off" }, "no API key");

  const { result, detail } = await runIntake(description, apiKey);
  return respond(result, detail);
}
