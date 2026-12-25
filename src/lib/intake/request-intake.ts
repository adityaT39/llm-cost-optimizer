import { z } from "zod";
import { postJson } from "../api/post-json";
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

/** Asks the server to turn a description into form lines. */
export const requestIntake = (description: string): Promise<IntakeResult> =>
  postJson(
    "/api/intake",
    { description } satisfies IntakeRequest,
    resultSchema,
    TIMEOUT_MS,
  );
