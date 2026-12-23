import { expect, it } from "vitest";
import { MAX_DESCRIPTION_LENGTH } from "../intake/contract";
import { MAX_OUTPUT_TOKENS } from "../intake/groq";
import { OUTPUT_JSON_SCHEMA } from "../intake/output-schema";
import { SYSTEM_PROMPT, wrapDescription } from "../intake/prompt";
import { LIMITS } from "./limits";

/** Dollars per million tokens for openai/gpt-oss-20b, from console.groq.com/docs. */
const INPUT_PRICE = 0.17;
const OUTPUT_PRICE = 0.36;

it("can't spend $5 a day, even if every call is as large as possible", () => {
  // A token is at least one byte, and a character is at most three here.
  const longestDescription = wrapDescription(
    "€".repeat(MAX_DESCRIPTION_LENGTH),
  );
  const inputTokens = Buffer.byteLength(
    SYSTEM_PROMPT + JSON.stringify(OUTPUT_JSON_SCHEMA) + longestDescription,
  );
  const costPerCall =
    (inputTokens * INPUT_PRICE + MAX_OUTPUT_TOKENS * OUTPUT_PRICE) / 1_000_000;

  expect(costPerCall * LIMITS.intakePerDay.max).toBeLessThan(1);
});
