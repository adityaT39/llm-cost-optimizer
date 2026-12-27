import { z } from "zod";
import { readJson } from "@/lib/api/read-json";
import { describeError, startRequest } from "@/lib/api/respond";
import { hasDatabase } from "@/lib/db/client";
import {
  type IntakeFailure,
  type IntakeRequest,
  type IntakeResult,
  MAX_DESCRIPTION_LENGTH,
} from "@/lib/intake/contract";
import { askGemini, GeminiError } from "@/lib/intake/gemini";
import { parseOutput } from "@/lib/intake/output-schema";
import { toLine } from "@/lib/intake/to-lines";
import { countUse } from "@/lib/limits/limits";
import { getVisitor } from "@/lib/limits/visitor";

const STATUS: Record<IntakeFailure, number> = {
  off: 503,
  "invalid-description": 400,
  limited: 429,
  capped: 503,
  busy: 429,
  unclear: 422,
  failed: 502,
};

const requestSchema = z.object({
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
}) satisfies z.ZodType<IntakeRequest>;

async function readDescription(request: Request): Promise<string | null> {
  const result = requestSchema.safeParse(await readJson(request));
  return result.success ? result.data.description : null;
}

/**
 * Counts this call and says which limit blocks it, if any. The visitor's own
 * limit comes first, so one visitor can't use up the day for everyone else.
 */
async function findBlock(
  request: Request,
): Promise<"limited" | "capped" | null> {
  if (!(await countUse("intakePerVisitor", getVisitor(request)))) {
    return "limited";
  }
  return (await countUse("intakePerDay", "everyone")) ? null : "capped";
}

/** Turns a plain-English description into form lines for the user to review. */
export async function POST(request: Request) {
  // Never log the description: people may paste names or secrets into it.
  const respond = startRequest("intake");
  const fail = (failure: IntakeFailure, detail: string) =>
    respond<IntakeResult>({ ok: false, failure }, STATUS[failure], detail);

  const description = await readDescription(request);
  if (description === null) {
    return fail("invalid-description", "empty, too long or not JSON");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("off", "no API key");
  // Without a database we can't count calls, so the spend cap would not hold.
  if (!hasDatabase()) return fail("off", "no database");

  try {
    const block = await findBlock(request);
    if (block) return fail(block, "limit reached");

    const workloads = parseOutput(await askGemini(description, apiKey));
    if (!workloads) return fail("failed", "output broke the schema");
    if (workloads.length === 0) return fail("unclear", "no workloads found");
    return respond<IntakeResult>(
      { ok: true, lines: workloads.map(toLine) },
      200,
      `${workloads.length} workloads`,
    );
  } catch (error) {
    // Our own messages are safe to log. Others can quote the text or the key.
    const detail =
      error instanceof GeminiError ? error.message : describeError(error);
    const isBusy = error instanceof GeminiError && error.status === 429;
    return fail(isBusy ? "busy" : "failed", detail);
  }
}
