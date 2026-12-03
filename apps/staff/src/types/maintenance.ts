import type { Reservation } from "./reservations";

// Shapes ASSUMED from the handbook's MaintenanceRequest model and Chapter 25.
// TO BE CONFIRMED WITH MEMBER 2 at integration time.

export const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const MAINTENANCE_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"] as const;
export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];

export type MaintenanceRequest = {
  id: string;
  title: string;
  description?: string | null;
  severity: Severity;
  status: MaintenanceStatus;
  room?: { id: string; roomNumber: string } | null; // null for a common area
  blocksRoom: boolean;
  blockFrom?: string | null; // "YYYY-MM-DD"
  blockUntil?: string | null; // "YYYY-MM-DD", empty means no end date
  createdAt: string; // a timestamp
};

// Request body for POST /api/staff/maintenance. ASSUMED field names.
export type ReportMaintenanceInput = {
  title: string;
  description?: string | undefined;
  roomId?: string | undefined;
  severity: Severity;
  blocksRoom: boolean;
  blockFrom?: string | undefined;
  blockUntil?: string | undefined;
};

// The handbook says the create endpoint returns the clashing reservations. Shape ASSUMED.
export type ReportMaintenanceResult = {
  request: MaintenanceRequest;
  affectedReservations: Reservation[];
};