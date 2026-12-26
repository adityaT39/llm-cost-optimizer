import { z } from "zod";
import type { Report } from "../engine/types";
import { describeError } from "../api/respond";
import { formatMoney } from "../format";
import { needsAttention } from "../reports/share-text";
import type { EmailOutcome, LeadKind } from "./contract";

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;
/** Resend's shared address. It only delivers to the owner of the Resend account. */
const DEFAULT_SENDER = "Overtoken <onboarding@resend.dev>";

const NEXT_STEP: Record<LeadKind, string> = {
  report: "Open the link any time to see each change and why we suggest it.",
  call: "We also saved your request for a call. Meterline is a fictional company, so nobody will contact you.",
  "price-alert":
    "We also saved your signup for price alerts. This is a demo project, so it doesn't send them yet.",
};

/** The text and HTML of the email. It never repeats anything the user typed. */
export function writeEmail(kind: LeadKind, report: Report, reportUrl: string) {
  const subject =
    report.monthlySavings > 0
      ? `Your LLM report: save ${formatMoney(report.annualSavings)} a year`
      : needsAttention(report)
        ? "Your LLM report: nothing cheaper, but check the warnings"
        : "Your LLM report: you already pay about as little as you can";
  const paragraphs = [
    `You spend about ${formatMoney(report.currentMonthlyCost)} a month on LLM APIs, and could spend ${formatMoney(report.optimisedMonthlyCost)}.`,
    NEXT_STEP[kind],
    "If you didn't ask for this, you can ignore it.",
  ];

  return {
    subject,
    text: [paragraphs[0], reportUrl, ...paragraphs.slice(1)].join("\n\n"),
    html: [
      `<p>${paragraphs[0]}</p>`,
      `<p><a href="${reportUrl}">Open your report</a></p>`,
      ...paragraphs.slice(1).map((paragraph) => `<p>${paragraph}</p>`),
    ].join("\n"),
  };
}

const errorSchema = z.object({ name: z.string() });

/** Without a domain, Resend refuses other people's addresses with this error. */
async function isRestricted(response: Response): Promise<boolean> {
  if (response.status !== 403) return false;
  const error = errorSchema.safeParse(await response.json().catch(() => null));
  return error.success && error.data.name === "validation_error";
}

/** `detail` must never hold an address or a key, because it is logged. */
function logFailure(detail: string): EmailOutcome {
  console.error(JSON.stringify({ event: "email", detail }));
  return "failed";
}

/** Sends an email. A failure is an outcome, not an error: the report is saved. */
export async function sendEmail(
  to: string,
  email: ReturnType<typeof writeEmail>,
): Promise<EmailOutcome> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return logFailure("no API key");

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_SENDER,
        to,
        ...email,
      }),
    });
    if (response.ok) return "sent";
    return (await isRestricted(response))
      ? "restricted"
      : logFailure(`Resend answered ${response.status}`);
  } catch (error) {
    return logFailure(describeError(error));
  }
}
