import { postJson } from "../api/post-json";
import {
  type ReportRequest,
  type ReportResult,
  reportResultSchema,
} from "./contract";

const TIMEOUT_MS = 15_000;

/** Asks the server to save a report and give it a link. */
export const requestReport = (request: ReportRequest): Promise<ReportResult> =>
  postJson("/api/reports", request, reportResultSchema, TIMEOUT_MS);
