import { USE_SAMPLE_DATA } from "../config";
import {
  sampleListMaintenance,
  sampleReport,
  sampleUpdateStatus,
} from "../mocks/maintenance";
import { sampleReservationsOverlapping } from "../mocks/reservations";
import type {
  MaintenanceRequest,
  MaintenanceStatus,
  ReportMaintenanceInput,
  ReportMaintenanceResult,
} from "../types/maintenance";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// ASSUMED: the handbook only lists "GET /api/staff/maintenance/{id}". A list endpoint for
// managers (maintenance.manage) is needed for this screen. TO BE CONFIRMED WITH MEMBER 2.
export async function listMaintenance(): Promise<MaintenanceRequest[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListMaintenance();
  }
  return api<MaintenanceRequest[]>("/staff/maintenance");
}

// POST /api/staff/maintenance ("Report issue", needs maintenance.report, handbook Chapter 19).
// The handbook says the endpoint returns the reservations a block clashes with.
// Body and response shapes are ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function reportMaintenance(
  input: ReportMaintenanceInput,
): Promise<ReportMaintenanceResult> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    const request = sampleReport(input);
    // In the real backend the server works out the clashes. Here we imitate that.
    const affectedReservations =
      request.blocksRoom && request.room && request.blockFrom
        ? sampleReservationsOverlapping(
            request.room.roomNumber,
            request.blockFrom,
            request.blockUntil ?? null,
          )
        : [];
    return { request, affectedReservations };
  }
  return api<ReportMaintenanceResult>("/staff/maintenance", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// PATCH /api/staff/maintenance/{id} ("Manage, resolve", needs maintenance.manage).
// The body { status } is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function updateMaintenanceStatus(id: string, status: MaintenanceStatus): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleUpdateStatus(id, status);
    return;
  }
  await api<unknown>(`/staff/maintenance/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}