import type { SavedLine } from "../workload/schema";

/** What the browser and /api/intake agree on. */

export const MAX_DESCRIPTION_LENGTH = 1000;

export interface IntakeRequest {
  description: string;
}

export const INTAKE_FAILURES = [
  /** No API key is set, so the AI is turned off. */
  "off",
  /** The description is empty or too long. */
  "invalid-description",
  /** The AI service's rate limit is used up. */
  "busy",
  /** The AI understood nothing it could turn into a workload. */
  "unclear",
  /** The call failed, timed out or returned data that broke the schema. */
  "failed",
] as const;

export type IntakeFailure = (typeof INTAKE_FAILURES)[number];

export type IntakeResult =
  { ok: true; lines: SavedLine[] } | { ok: false; failure: IntakeFailure };
