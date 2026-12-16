import { daysFromTodayIso } from "../lib/today";
import type { AuditEntry } from "../types/audit";

// SAMPLE DATA ONLY. Action names other than reservation.create, stay.check_in and
// stay.check_out are ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
const at = (daysAgo: number, time: string) => `${daysFromTodayIso(-daysAgo)}T${time}Z`;

export const SAMPLE_AUDIT: AuditEntry[] = [
  {
    id: "audit-1",
    createdAt: at(0, "08:30:00"),
    action: "auth.login",
    entityType: "User",
    entityId: "user-1",
    actor: { fullName: "Sample admin" },
    before: null,
    after: null,
  },
  {
    id: "audit-2",
    createdAt: at(0, "09:05:00"),
    action: "reservation.create",
    entityType: "Reservation",
    entityId: "SAMP0007",
    actor: { fullName: "Sample receptionist" },
    before: null,
    after: { status: "CONFIRMED", room: "102", nights: 2 },
  },
  {
    id: "audit-3",
    createdAt: at(0, "11:40:00"),
    action: "stay.check_in",
    entityType: "Stay",
    entityId: "stay-12",
    actor: { fullName: "Sample receptionist" },
    before: { roomStatus: "AVAILABLE" },
    after: { roomStatus: "OCCUPIED" },
  },
  {
    id: "audit-4",
    createdAt: at(1, "10:15:00"),
    action: "reservation.cancel",
    entityType: "Reservation",
    entityId: "SAMP0003",
    actor: { fullName: "Sample manager" },
    before: { status: "CONFIRMED" },
    after: { status: "CANCELLED", reason: "Guest changed plans" },
  },
  {
    id: "audit-5",
    createdAt: at(1, "13:20:00"),
    action: "stay.check_out",
    entityType: "Stay",
    entityId: "stay-09",
    actor: { fullName: "Sample receptionist" },
    before: { roomStatus: "OCCUPIED" },
    after: { roomStatus: "DIRTY" },
  },
  {
    id: "audit-6",
    createdAt: at(2, "14:02:00"),
    action: "maintenance.block_room",
    entityType: "MaintenanceRequest",
    entityId: "maint-1",
    actor: { fullName: "Sample manager" },
    before: { roomStatus: "AVAILABLE" },
    after: { roomStatus: "OUT_OF_SERVICE" },
  },
  {
    id: "audit-7",
    createdAt: at(3, "09:45:00"),
    action: "user.deactivate",
    entityType: "User",
    entityId: "user-5",
    actor: { fullName: "Sample admin" },
    before: { isActive: true },
    after: { isActive: false },
  },
  {
    id: "audit-8",
    createdAt: at(4, "16:30:00"),
    action: "permission.denied",
    entityType: "Reservation",
    entityId: null,
    actor: { fullName: "Sample housekeeper" },
    before: null,
    after: { attempted: "reservations.cancel" },
  },
  {
    id: "audit-9",
    createdAt: at(5, "07:00:00"),
    action: "room.status_change",
    entityType: "Room",
    entityId: "room-105",
    actor: null,
    before: { status: "DIRTY" },
    after: { status: "AVAILABLE" },
  },
];

// Entries added while the app runs (a payment, a refund), so the Audit log screen agrees.
// The action names are ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
const extra: AuditEntry[] = [];
let nextAuditId = 100;

export function sampleAddAudit(entry: Omit<AuditEntry, "id" | "createdAt">): void {
  extra.unshift({ ...entry, id: `audit-${nextAuditId++}`, createdAt: new Date().toISOString() });
}

export function sampleListAudit(): AuditEntry[] {
  return [...extra, ...SAMPLE_AUDIT];
}