// Shape ASSUMED from the handbook's AuditLog model. TO BE CONFIRMED WITH MEMBER 2 for the real
// GET /api/staff/audit-logs response (it may be paged, and the actor may come in another shape).
export type AuditEntry = {
  id: string;
  createdAt: string; // a date and time as text, for example "2026-12-04T08:30:00Z"
  action: string; // for example "reservation.create"
  entityType: string; // for example "Reservation"
  entityId: string | null;
  actor: { fullName: string } | null; // empty when the system itself did it
  before: Record<string, unknown> | null; // empty for a new record
  after: Record<string, unknown> | null;
  ipAddress?: string | null;
};