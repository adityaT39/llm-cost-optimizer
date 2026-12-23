"use client";

import Link from "next/link";
import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/button-styles";
import { SelectField, TextField } from "@/components/workload/fields";
import type { WorkloadLine } from "@/lib/engine/types";
import {
  type EmailOutcome,
  emailSchema,
  type LeadKind,
  type LeadRequest,
  type LeadResult,
  MAX_COMPANY_LENGTH,
  ROLES,
  SPEND_BANDS,
} from "@/lib/leads/contract";
import { requestLead } from "@/lib/leads/request-lead";
import type { SaveFailure } from "@/lib/reports/contract";

const FAILURE_MESSAGES: Record<SaveFailure, string> = {
  off: "Saving is turned off right now. Your report stays in this browser.",
  invalid: "Something in the form isn't right. Check it and try again.",
  limited: "You've sent this form too many times. Try again in an hour.",
  failed: "We couldn't save that. Please try again.",
};

const EMAIL_MESSAGES: Record<EmailOutcome, string> = {
  sent: "We've emailed you the link too.",
  restricted:
    "We couldn't email it to you, because this demo can only send email to its owner. Keep this link to come back to your report.",
  limited:
    "We limit how often we email one address, so keep this link instead.",
  failed:
    "The email didn't go out. Keep this link to come back to your report.",
};

type SavedLead = Extract<LeadResult, { ok: true }>;

type Status =
  | { name: "idle" | "sending" }
  | { name: "error"; failure: SaveFailure }
  | { name: "saved"; lead: SavedLead };

/** Asks for an email address, and saves the report with it. */
export function LeadForm({
  kind,
  workload,
  submitLabel,
  savedMessage,
  asksAboutCompany = false,
}: {
  kind: LeadKind;
  workload: WorkloadLine[];
  submitLabel: string;
  savedMessage: string;
  asksAboutCompany?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [status, setStatus] = useState<Status>({ name: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const isSending = status.name === "sending";

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isSending) return;

    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setEmailError("Enter an email address, such as you@company.com.");
      formRef.current?.querySelector("input")?.focus();
      return;
    }

    setStatus({ name: "sending" });
    const result = await requestLead({
      kind,
      email: parsedEmail.data,
      company: company.trim() || undefined,
      role: (role || undefined) as LeadRequest["role"],
      spendBand: (spendBand || undefined) as LeadRequest["spendBand"],
      workload,
    });
    setStatus(
      result.ok
        ? { name: "saved", lead: result }
        : { name: "error", failure: result.failure },
    );
  }

  return (
    <div>
      {status.name !== "saved" && (
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <TextField
            id={`${kind}-email`}
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            error={emailError}
            onChange={(value) => {
              setEmail(value);
              setEmailError(undefined);
            }}
          />
          {asksAboutCompany && (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                id={`${kind}-company`}
                label="Company (optional)"
                autoComplete="organization"
                maxLength={MAX_COMPANY_LENGTH}
                value={company}
                onChange={setCompany}
              />
              <OptionalSelect
                id={`${kind}-role`}
                label="Role (optional)"
                options={ROLES}
                value={role}
                onChange={setRole}
              />
              <OptionalSelect
                id={`${kind}-spend`}
                label="Monthly LLM spend (optional)"
                options={SPEND_BANDS}
                value={spendBand}
                onChange={setSpendBand}
              />
            </div>
          )}
          <button
            type="submit"
            aria-disabled={isSending}
            className={`${buttonStyles.primary} self-start aria-disabled:opacity-70`}
          >
            {isSending ? "Saving…" : submitLabel}
          </button>
        </form>
      )}
      <div role="status">
        {status.name === "error" && (
          <p className="mt-3 font-medium text-danger">
            {FAILURE_MESSAGES[status.failure]}
          </p>
        )}
        {status.name === "saved" && (
          <Saved message={savedMessage} lead={status.lead} />
        )}
      </div>
    </div>
  );
}

function Saved({ message, lead }: { message: string; lead: SavedLead }) {
  const ref = useRef<HTMLDivElement>(null);

  // The form is gone, so keyboard users continue from here, next to the link.
  useEffect(() => ref.current?.focus(), []);

  return (
    <div ref={ref} tabIndex={-1} className="flex flex-col gap-2 outline-none">
      <p className="font-medium">{message}</p>
      <p>
        <Link
          href={lead.reportPath}
          className="font-medium wrap-anywhere text-accent underline underline-offset-4"
        >
          {window.location.origin + lead.reportPath}
        </Link>
      </p>
      <p className="text-muted">{EMAIL_MESSAGES[lead.email]}</p>
    </div>
  );
}

function OptionalSelect({
  options,
  ...field
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <SelectField {...field}>
      <option value="">Prefer not to say</option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </SelectField>
  );
}
