import type { Report } from "@/lib/engine/types";
import { Assumptions } from "./assumptions";
import { Headline } from "./headline";
import { LeverChart } from "./lever-chart";
import { LineReport } from "./line-report";
import { SavingsMessage } from "./savings-message";

/** The whole report. It only needs the data, so shared links can use it too. */
export function ReportView({ report }: { report: Report }) {
  return (
    <div className="flex flex-col gap-6">
      <Headline report={report} />
      <SavingsMessage report={report} />
      <LeverChart report={report} />
      {report.lines.map((result, index) => (
        <LineReport key={index} result={result} number={index + 1} />
      ))}
      <Assumptions report={report} />
    </div>
  );
}
