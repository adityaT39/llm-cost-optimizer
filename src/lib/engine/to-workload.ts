import type { Report, WorkloadLine } from "./types";

/** The lines a report was worked out from. */
export const toWorkload = (report: Report): WorkloadLine[] =>
  report.lines.map(({ line }) => line);
