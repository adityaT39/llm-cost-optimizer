import { z } from "zod";
import { MAX_LINES, workloadLineSchema } from "../workload/schema";

/** What the browser and /api/leads agree on. */

export const LEAD_KINDS = ["report", "call", "price-alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

export const ROLES = [
  "Founder or executive",
  "Engineering lead",
  "Engineer",
  "Product or finance",
  "Other",
] as const;

export const SPEND_BANDS = [
  "Under $500",
  "$500 to $5,000",
  "$5,000 to $25,000",
  "Over $25,000",
] as const;

export const MAX_COMPANY_LENGTH = 100;

export const emailSchema = z.string().trim().pipe(z.email().max(254));

export const leadRequestSchema = z.object({
  kind: z.enum(LEAD_KINDS),
  email: emailSchema,
  company: z
    .string()
    .trim()
    .min(1)
    .max(MAX_COMPANY_LENGTH)
    // Postgres can't store some control characters, and no name needs any.
    .regex(/^\P{Cc}+$/u)
    .optional(),
  role: z.enum(ROLES).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  workload: z.array(workloadLineSchema).min(1).max(MAX_LINES),
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

export const EMAIL_OUTCOMES = [
  "sent",
  /** Without our own domain, Resend only delivers to the site's owner. */
  "restricted",
  /** This address already had as many emails as we allow in a day. */
  "limited",
  "failed",
] as const;

export type EmailOutcome = (typeof EMAIL_OUTCOMES)[number];

export const LEAD_FAILURES = [
  /** No database is set up, so nothing can be saved. */
  "off",
  "invalid",
  /** This visitor sent too many forms. */
  "limited",
  "failed",
] as const;

export type LeadFailure = (typeof LEAD_FAILURES)[number];

export const leadResultSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    /** The path of the saved report, such as "/r/abc". */
    reportPath: z.string().startsWith("/r/"),
    email: z.enum(EMAIL_OUTCOMES),
  }),
  z.object({ ok: z.literal(false), failure: z.enum(LEAD_FAILURES) }),
]);

export type LeadResult = z.infer<typeof leadResultSchema>;
