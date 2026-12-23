"use client";

import { buttonStyles } from "@/components/button-styles";

/** Shown when the database can't be reached. */
export default function ReportError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4 px-4 pt-4 pb-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        We couldn&apos;t open this report
      </h1>
      <p className="text-muted">
        The report may still be saved. Try again in a minute.
      </p>
      <button type="button" onClick={retry} className={buttonStyles.primary}>
        Try again
      </button>
    </main>
  );
}
