import type { WorkloadLine } from "@/lib/engine/types";
import { LeadForm } from "./lead-form";

/** Offered when there is little to save today. */
export function PriceAlert({ workload }: { workload: WorkloadLine[] }) {
  return (
    <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5">
      <div>
        <h3 className="text-lg font-semibold">
          Tell me when prices drop for my stack
        </h3>
        <p className="mt-1 text-muted">
          We&apos;ll save your setup with your email address. This is a demo
          project, so it doesn&apos;t send price alerts yet.
        </p>
      </div>
      <LeadForm
        kind="price-alert"
        workload={workload}
        submitLabel="Sign me up"
        savedMessage="You're signed up, and your report is saved."
      />
    </div>
  );
}
