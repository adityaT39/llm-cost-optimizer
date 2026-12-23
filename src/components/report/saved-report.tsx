"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/button-styles";
import { useWorkload } from "@/components/workload/use-workload";
import { optimise } from "@/lib/engine/optimise";
import { parseWorkload } from "@/lib/workload/schema";
import { ReportView } from "./report-view";

/** Works out the report from the form lines saved in this browser. */
export function SavedReport() {
  const drafts = useWorkload();
  if (!drafts) {
    return <p className="min-h-screen text-muted">Working out your savings…</p>;
  }

  const workload = parseWorkload(drafts);
  if (!workload) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">
          Your report needs a few more details
        </h1>
        <p className="text-muted">
          Fill in the form first, and your savings will show up here.
        </p>
        <Link href="/" className={buttonStyles.primary}>
          Go to the form
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/" className="self-start underline underline-offset-4">
        Edit your numbers
      </Link>
      <ReportView
        // New numbers make a new report, so a link to the old one must not stay.
        key={JSON.stringify(workload)}
        report={optimise(workload)}
        isOwner
      />
    </div>
  );
}
