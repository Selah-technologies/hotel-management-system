import { useState } from "react";
import { Link } from "react-router";
import { listMyReservations } from "../api/reservations";
import { ButtonLink } from "../components/Button";
import { PageHeader } from "../components/PageHeader";
import { StatusBadge } from "../components/StatusBadge";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States";
import { useLoad } from "../hooks/useLoad";
import { todayISO } from "../lib/dates";
import { formatShortDate } from "../lib/formatDate";
import { isUpcoming, stayOf } from "../lib/reservationInfo";

export function MyReservationsPage() {
  const { data, loading, error, reload } = useLoad(listMyReservations);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const today = todayISO();
  const upcoming = (data ?? []).filter((r) => isUpcoming(r, today));
  const past = (data ?? []).filter((r) => !isUpcoming(r, today));
  const shown = tab === "upcoming" ? upcoming : past;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader title="My reservations" action={<ButtonLink to="/" variant="accent">Book a room</ButtonLink>} />
      <div role="tablist" className="mb-5 flex gap-2">
        {(["upcoming", "past"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === t ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-line"}`}
          >
            {t === "upcoming" ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
          </button>
        ))}
      </div>
      {loading ? <LoadingBlock /> : null}
      {error ? <ErrorBlock message={error} onRetry={reload} /> : null}
      {data && shown.length === 0 ? <EmptyBlock title={tab === "upcoming" ? "No upcoming reservations" : "No past reservations"} /> : null}
      <ul className="space-y-3">
        {shown.map((r) => {
          const s = stayOf(r);
          return (
            <li key={r.id}>
              <Link to={`/account/reservations/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-4 hover:border-accent">
                <div>
                  <p className="font-mono text-sm font-semibold text-ink">{r.code}</p>
                  <p className="text-sm text-ink">{s.roomName}</p>
                  <p className="text-xs text-ink-soft">{formatShortDate(s.checkInDate)} → {formatShortDate(s.checkOutDate)}</p>
                </div>
                <StatusBadge status={r.status} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
