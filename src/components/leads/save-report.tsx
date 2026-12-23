import type { WorkloadLine } from "@/lib/engine/types";
import { LeadForm } from "./lead-form";

/** Saves the report under its own link and emails that link. */
export function SaveReport({ workload }: { workload: WorkloadLine[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-accent-soft p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Keep this report</h2>
        <p className="mt-1 text-muted">
          Get a link you can come back to or send to your team. Anyone with the
          link sees the models, volumes and savings, but never your contact
          details.
        </p>
      </div>
      <LeadForm
        kind="report"
        workload={workload}
        submitLabel="Email me this report"
        savedMessage="Your report is saved."
        asksAboutCompany
      />
    </section>
  );
}
