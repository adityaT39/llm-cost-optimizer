import type { Report } from "@/lib/engine/types";
import { SaveReport } from "@/components/leads/save-report";
import { ShareReport } from "@/components/share/share-report";
import { toWorkload } from "@/lib/engine/to-workload";
import { Assumptions } from "./assumptions";
import { Headline } from "./headline";
import { LeverChart } from "./lever-chart";
import { LineReport } from "./line-report";
import { SavingsMessage } from "./savings-message";

/**
 * The whole report. It only needs the data, so shared links can use it too.
 * `isOwner` adds the forms that ask for the visitor's own contact details.
 */
export function ReportView({
  report,
  isOwner = false,
}: {
  report: Report;
  isOwner?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <Headline report={report} />
      {isOwner && <ShareReport report={report} />}
      <SavingsMessage report={report} isOwner={isOwner} />
      {report.monthlySavings > 0 && <LeverChart report={report} />}
      {report.lines.map((result, index) => (
        <LineReport key={index} result={result} number={index + 1} />
      ))}
      {isOwner && <SaveReport workload={toWorkload(report)} />}
      <Assumptions report={report} />
    </div>
  );
}
