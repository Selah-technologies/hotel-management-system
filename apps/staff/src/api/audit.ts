import { USE_SAMPLE_DATA } from "../config";
import { sampleListAudit } from "../mocks/audit";
import type { AuditEntry } from "../types/audit";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/audit-logs (needs audit.view, handbook Chapter 19). Read-only: the log is
// append-only, so there is no create, update or delete here. Response shape ASSUMED.
export async function listAuditLogs(): Promise<AuditEntry[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListAudit();
  }
  return api<AuditEntry[]>("/staff/audit-logs");
}