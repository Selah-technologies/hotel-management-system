import type { ReservationStatus } from "../types/reservations";

// The handbook defines badge colours for room statuses only. These are my choice,
// TO BE CONFIRMED WITH THE TEAM (Member 4, UX). The text is always shown too.
const STATUS_STYLES: Record<ReservationStatus, { label: string; classes: string }> = {
  PENDING: { label: "Pending", classes: "bg-yellow-100 text-yellow-900" },
  CONFIRMED: { label: "Confirmed", classes: "bg-blue-100 text-blue-900" },
  CHECKED_IN: { label: "Checked in", classes: "bg-green-100 text-green-900" },
  CHECKED_OUT: { label: "Checked out", classes: "bg-slate-100 text-slate-900" },
  CANCELLED: { label: "Cancelled", classes: "bg-red-100 text-red-900" },
  NO_SHOW: { label: "No-show", classes: "bg-orange-100 text-orange-900" },
};

export function reservationStatusLabel(status: ReservationStatus): string {
  return STATUS_STYLES[status].label;
}

type ReservationStatusBadgeProps = {
  status: ReservationStatus;
};

export default function ReservationStatusBadge({ status }: ReservationStatusBadgeProps) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}