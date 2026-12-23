import type { Metadata } from "next";
import { SavedReport } from "@/components/report/saved-report";

export const metadata: Metadata = {
  title: "Your savings",
  // This page only shows what is saved in the visitor's own browser.
  robots: { index: false },
};

export default function ResultsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-4 pb-16 sm:px-6">
      <SavedReport />
    </main>
  );
}
