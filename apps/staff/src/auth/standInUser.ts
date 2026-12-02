import type { CurrentUser, Permission, StaffRole } from "./types";

// Copied from the handbook's PROPOSED matrix (Chapter 21).
// Every cell is TO BE CONFIRMED WITH HOTEL. The real list will come from the API.
export const PERMISSIONS_BY_ROLE: Record<StaffRole, Permission[]> = {
  ADMIN: [
    "rooms.view", "rooms.manage", "rates.manage", "reservations.view",
    "reservations.create", "reservations.update", "reservations.cancel",
    "guests.view", "guests.manage", "stays.check_in", "stays.check_out",
    "invoices.view", "payments.record", "payments.refund", "services.order",
    "services.catalog", "housekeeping.view_all", "housekeeping.assign",
    "housekeeping.update", "maintenance.report", "maintenance.manage",
    "reports.operational", "reports.financial", "users.manage", "settings.manage",
    "audit.view",
  ],
  MANAGER: [
    "rooms.view", "rates.manage", "reservations.view", "reservations.cancel",
    "guests.view", "invoices.view", "payments.refund", "services.catalog",
    "housekeeping.view_all", "housekeeping.assign", "maintenance.report",
    "maintenance.manage", "reports.operational", "reports.financial",
  ],
  RECEPTIONIST: [
    "rooms.view", "reservations.view", "reservations.create", "reservations.update",
    "reservations.cancel", "guests.view", "guests.manage", "stays.check_in",
    "stays.check_out", "invoices.view", "payments.record", "services.order",
    "housekeeping.view_all", "maintenance.report",
  ],
  HOUSEKEEPING: ["housekeeping.view_own", "housekeeping.update", "maintenance.report"],
};

export const STAFF_ROLES = Object.keys(PERMISSIONS_BY_ROLE) as StaffRole[];

export const ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  RECEPTIONIST: "Receptionist",
  HOUSEKEEPING: "Housekeeping",
};

// True when the text is one of the four role names (a "type guard").
export function isStaffRole(value: string): value is StaffRole {
  return value in PERMISSIONS_BY_ROLE;
}

// TEMPORARY: builds a fake signed-in user for the demo.
export function buildUser(role: StaffRole): CurrentUser {
  return {
    displayName: "Test user",
    role,
    permissions: PERMISSIONS_BY_ROLE[role],
  };
}