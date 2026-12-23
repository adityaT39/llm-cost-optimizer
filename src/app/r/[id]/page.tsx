import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/button-styles";
import { ReportView } from "@/components/report/report-view";
import { optimise } from "@/lib/engine/optimise";
import { loadWorkload } from "@/lib/reports/load-workload";

export const metadata: Metadata = {
  title: "Saved report",
  // Only people who were given the link should find a report.
  robots: { index: false },
};

export default function SavedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-4 pb-16 sm:px-6">
      <Suspense
        fallback={
          <p className="min-h-screen text-muted">Opening the report…</p>
        }
      >
        <SavedReport reportId={params.then(({ id }) => id)} />
      </Suspense>
    </main>
  );
}

async function SavedReport({ reportId }: { reportId: Promise<string> }) {
  const workload = await loadWorkload(await reportId);
  if (!workload) notFound();

  return (
    <>
      <ReportView report={optimise(workload)} />
      <Link href="/" className={`${buttonStyles.primary} self-start`}>
        Check your own LLM bill
      </Link>
    </>
  );
}
