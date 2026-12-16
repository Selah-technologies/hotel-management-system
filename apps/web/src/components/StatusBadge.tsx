import type { ReservationStatus } from "../types/reservations";

// Colours and words for each reservation status. The status itself always comes from the API.
const LOOK: Record<ReservationStatus, { label: string; style: string }> = {
  PENDING: { label: "Pending", style: "bg-warn-soft text-warn" },
  CONFIRMED: { label: "Confirmed", style: "bg-success-soft text-success" },
  CHECKED_IN: { label: "Checked in", style: "bg-accent-soft text-accent-dark" },
  CHECKED_OUT: { label: "Completed", style: "bg-black/5 text-ink-soft" },
  CANCELLED: { label: "Cancelled", style: "bg-danger-soft text-danger" },
  NO_SHOW: { label: "No-show", style: "bg-black/5 text-ink-soft" },
};

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const look = LOOK[status];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${look.style}`}>{look.label}</span>;
}
