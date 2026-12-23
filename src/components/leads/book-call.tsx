"use client";

import { useEffect, useRef, useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { LeadForm } from "./lead-form";

/** Offered when the savings are high. The form opens only when asked for. */
export function BookCall({ workload }: { workload: WorkloadLine[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) panelRef.current?.querySelector("input")?.focus();
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-surface px-5 font-medium text-accent underline-offset-4 hover:underline"
      >
        Book a call
      </button>
    );
  }

  return (
    <div
      ref={panelRef}
      className="mt-5 flex flex-col gap-4 rounded-xl bg-surface p-4 text-foreground sm:p-6"
    >
      <p className="text-muted">
        Meterline is a fictional company, so we&apos;ll save your request but
        nobody will call.
      </p>
      <LeadForm
        kind="call"
        workload={workload}
        submitLabel="Request a call"
        savedMessage="Your request and report are saved."
        asksAboutCompany
      />
    </div>
  );
}
