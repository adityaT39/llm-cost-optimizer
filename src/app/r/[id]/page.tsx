import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/button-styles";
import { ReportView } from "@/components/report/report-view";
import { ShareButtons } from "@/components/share/share-buttons";
import { optimise } from "@/lib/engine/optimise";
import { formatMoney } from "@/lib/format";
import { loadWorkload } from "@/lib/reports/load-workload";
import { getShareText } from "@/lib/reports/share-text";
import { getSiteUrl } from "@/lib/site-url";

type Props = PageProps<"/r/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Only people who were given the link should find a report.
  const robots = { index: false };
  const { id } = await params;
  const workload = await loadWorkload(id);
  if (!workload) return { title: "Report not found", robots };

  const report = optimise(workload);
  const title = getShareText(report);
  const description = `${formatMoney(report.currentMonthlyCost)} a month today, ${formatMoney(report.optimisedMonthlyCost)} with cheaper models, caching and batching. Check your own bill for free.`;
  return {
    title,
    description,
    robots,
    openGraph: {
      title,
      description,
      url: `/r/${id}`,
      siteName: "Overtoken",
      type: "website",
    },
  };
}

export default function SharedReportPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-4 pb-16 sm:px-6">
      <Suspense
        fallback={
          <p className="min-h-screen text-muted">Opening the report…</p>
        }
      >
        <SharedReport params={params} />
      </Suspense>
    </main>
  );
}

async function SharedReport({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const workload = await loadWorkload(id);
  if (!workload) notFound();
  const report = optimise(workload);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-accent-soft p-4 sm:px-6">
        <p className="font-medium">
          This report was made for another team. What would yours say?
        </p>
        <Link href="/" className={buttonStyles.primary}>
          Check your own LLM bill
        </Link>
      </div>
      <ReportView report={report} />
      <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="text-xl font-semibold">Pass this report on</h2>
        <ShareButtons
          url={`${getSiteUrl()}/r/${id}`}
          text={getShareText(report)}
        />
      </section>
    </>
  );
}
