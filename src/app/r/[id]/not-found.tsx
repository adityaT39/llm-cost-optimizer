import Link from "next/link";
import { buttonStyles } from "@/components/button-styles";

export default function ReportNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4 px-4 pt-4 pb-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        We couldn&apos;t find that report
      </h1>
      <p className="text-muted">
        Check that you have the whole link, or make a new report.
      </p>
      <Link href="/" className={buttonStyles.primary}>
        Make a report
      </Link>
    </main>
  );
}
