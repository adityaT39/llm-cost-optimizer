"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/button-styles";
import type { Report } from "@/lib/engine/types";
import { toWorkload } from "@/lib/engine/to-workload";
import type { SaveFailure } from "@/lib/reports/contract";
import { requestReport } from "@/lib/reports/request-report";
import { getShareText } from "@/lib/reports/share-text";
import { ShareButtons } from "./share-buttons";

const FAILURE_MESSAGES: Record<SaveFailure, string> = {
  off: "Sharing is turned off right now.",
  invalid: "We couldn't read this report. Edit your numbers and try again.",
  limited: "You've made too many links. Try again in an hour.",
  failed: "We couldn't make a link. Please try again.",
};

type Status =
  | { name: "idle" | "saving" }
  | { name: "error"; failure: SaveFailure }
  | { name: "shared"; reportPath: string };

/** Makes a public link for a report that only exists in this browser so far. */
export function ShareReport({ report }: { report: Report }) {
  const [status, setStatus] = useState<Status>({ name: "idle" });
  const isSaving = status.name === "saving";

  async function handleShare() {
    if (isSaving) return;
    setStatus({ name: "saving" });
    const result = await requestReport({ workload: toWorkload(report) });
    setStatus(
      result.ok
        ? { name: "shared", reportPath: result.reportPath }
        : { name: "error", failure: result.failure },
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Share these savings</h2>
        <p className="mt-1 text-muted">
          Anyone with the link sees your models, volumes and savings. No email
          address needed.
        </p>
      </div>
      {status.name === "shared" ? (
        <SharedLink reportPath={status.reportPath} report={report} />
      ) : (
        <button
          type="button"
          onClick={handleShare}
          aria-disabled={isSaving}
          className={`${buttonStyles.secondary} self-start aria-disabled:opacity-70`}
        >
          {isSaving ? "Making a link…" : "Get a public link"}
        </button>
      )}
      <p role="status" className="font-medium text-danger empty:hidden">
        {status.name === "error" && FAILURE_MESSAGES[status.failure]}
      </p>
    </section>
  );
}

function SharedLink({
  reportPath,
  report,
}: {
  reportPath: string;
  report: Report;
}) {
  const url = window.location.origin + reportPath;
  const linkRef = useRef<HTMLAnchorElement>(null);

  // The button that made the link is gone, so focus moves to its result.
  useEffect(() => linkRef.current?.focus(), []);

  return (
    <div className="flex flex-col gap-3">
      <Link
        ref={linkRef}
        href={reportPath}
        className="self-start font-medium wrap-anywhere text-accent underline underline-offset-4"
      >
        {url}
      </Link>
      <ShareButtons url={url} text={getShareText(report)} />
    </div>
  );
}
