import { postJson } from "../api/post-json";
import {
  type LeadRequest,
  type LeadResult,
  leadResultSchema,
} from "./contract";

/** Longer than the server's own limits, so its answer normally arrives first. */
const TIMEOUT_MS = 25_000;

/** Asks the server to save a report with the visitor's contact details. */
export const requestLead = (lead: LeadRequest): Promise<LeadResult> =>
  postJson("/api/leads", lead, leadResultSchema, TIMEOUT_MS);
