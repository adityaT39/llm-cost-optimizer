import { z } from "zod";
import { OUTPUT_JSON_SCHEMA } from "./output-schema";
import { SYSTEM_PROMPT, wrapDescription } from "./prompt";

export const INTAKE_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${INTAKE_MODEL}:generateContent`;

const TIMEOUT_MS = 10_000;
/** Room for five workloads and brief reasoning. It also caps the cost of a call. */
export const MAX_OUTPUT_TOKENS = 2000;

const responseSchema = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({
          parts: z.array(z.object({ text: z.string() })).min(1),
        }),
      }),
    )
    .min(1),
});

/** Its message must never include the description or the key, because it is logged. */
export class GeminiError extends Error {
  /** `status` is the HTTP status, or null if there was no usable response. */
  constructor(
    message: string,
    readonly status: number | null = null,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

/** Asks the model to read the description, and returns the text of its answer. */
export async function askGemini(
  description: string,
  apiKey: string,
): Promise<string> {
  const response = await fetch(GEMINI_URL, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      // Sent as a header, because URLs end up in logs.
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        { role: "user", parts: [{ text: wrapDescription(description) }] },
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: "minimal" },
        responseMimeType: "application/json",
        responseJsonSchema: OUTPUT_JSON_SCHEMA,
      },
    }),
  });
  if (!response.ok) {
    throw new GeminiError(
      `Gemini answered ${response.status}`,
      response.status,
    );
  }

  const body = responseSchema.safeParse(await response.json());
  if (!body.success) throw new GeminiError("Gemini's answer had no text");
  return body.data.candidates[0].content.parts.map(({ text }) => text).join("");
}
