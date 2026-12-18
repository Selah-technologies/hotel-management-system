import { paymentLabel } from "../lib/payments";
import { formatDate } from "../lib/formatDate";
import { formatMoney } from "../lib/formatMoney";
import { stayOf } from "../lib/reservationInfo";
import type { Reservation } from "../types/reservations";
import { StatusBadge } from "./StatusBadge";

// The details of one booking. Used on the confirmation page and the reservation page.
export function ReservationSummary({ r }: { r: Reservation }) {
  const s = stayOf(r);
  const rows: [string, string][] = [
    ["Room", `${s.roomName}${s.roomNumber ? ` · ${s.roomNumber}` : ""}`],
    ["Check-in", formatDate(s.checkInDate)],
    ["Check-out", formatDate(s.checkOutDate)],
    ["Guests", `${r.adults} adult${r.adults === 1 ? "" : "s"}${r.children ? `, ${r.children} child${r.children === 1 ? "" : "ren"}` : ""}`],
  ];
  if (r.totalAmount != null) rows.push(["Total", formatMoney(r.totalAmount)]);
  rows.push(["Payment", paymentLabel(r.paymentStatus)]);
  if (r.specialRequests) rows.push(["Special requests", r.specialRequests]);

  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-soft">Reservation code</p>
          <p className="font-mono text-xl font-semibold text-ink">{r.code}</p>
        </div>
        <StatusBadge status={r.status} />
      </div>
      <dl className="divide-y divide-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2.5">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="text-right text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
