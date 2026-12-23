import { z } from "zod";
import { OUTPUT_JSON_SCHEMA } from "./output-schema";
import { SYSTEM_PROMPT, wrapDescription } from "./prompt";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const INTAKE_MODEL = "openai/gpt-oss-20b";

const TIMEOUT_MS = 10_000;
/** Room for five workloads and brief reasoning. It also caps the cost of a call. */
export const MAX_OUTPUT_TOKENS = 2000;

const responseSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string() }) }))
    .min(1),
});

/** Its message must never include the description or the key, because it is logged. */
export class GroqError extends Error {
  /** `status` is the HTTP status, or null if there was no usable response. */
  constructor(
    message: string,
    readonly status: number | null = null,
  ) {
    super(message);
    this.name = "GroqError";
  }
}

/** Asks the model to read the description, and returns the text of its answer. */
export async function askGroq(
  description: string,
  apiKey: string,
): Promise<string> {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: INTAKE_MODEL,
      temperature: 0,
      reasoning_effort: "low",
      include_reasoning: false,
      max_completion_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: wrapDescription(description) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "workloads",
          strict: true,
          schema: OUTPUT_JSON_SCHEMA,
        },
      },
    }),
  });
  if (!response.ok) {
    throw new GroqError(`Groq answered ${response.status}`, response.status);
  }

  const body = responseSchema.safeParse(await response.json());
  if (!body.success) throw new GroqError("Groq's answer had no message");
  return body.data.choices[0].message.content;
}
