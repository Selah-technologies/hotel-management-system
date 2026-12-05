import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../api/client";
import { checkIn, checkOut, listArrivals, listInHouse } from "../api/stays";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import PageHeader from "../components/PageHeader";
import ReservationStatusBadge from "../components/ReservationStatusBadge";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { formatDate } from "../lib/formatDate";
import { todayIso } from "../lib/today";
import type { Reservation } from "../types/reservations";
import { latestCheckOut } from "../lib/stayDates";

// The latest check-out date among a reservation's rooms ("YYYY-MM-DD" sorts correctly as text).
// function latestCheckOut(rooms: ReservationRoom[]): string {
//   return rooms.map((entry) => entry.checkOutDate).sort().at(-1) ?? "";
// }

function stayingUntil(reservation: Reservation): string {
  const out = latestCheckOut(reservation.rooms);
  return out === "" ? "" : `Staying until ${formatDate(out)}`;
}

function departureNote(reservation: Reservation, today: string): string {
  const out = latestCheckOut(reservation.rooms);
  if (out === "") return "";
  if (out === today) return "Departs today";
  if (out < today) return `Overdue: was due out ${formatDate(out)}`;
  return `Departs ${formatDate(out)}`;
}

type SectionProps = {
  title: string;
  items: Reservation[] | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  emptyText: string;
  note: (reservation: Reservation) => string;
  actionLabel: string;
  onAction?: (id: string) => void; // missing when the user may not do this action
  busyId: string | null;
};

function Section({
  title,
  items,
  loading,
  error,
  reload,
  emptyText,
  note,
  actionLabel,
  onAction,
  busyId,
}: SectionProps) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-ink">{title}</h2>

      {loading && (
        <p role="status" className="text-sm text-ink-soft">
          Loading…
        </p>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-danger">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && items && items.length === 0 && (
        <p className="rounded-xl border border-line bg-white p-4 text-sm text-ink-soft">{emptyText}</p>
      )}

      {!loading && !error && items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p>
                  <Link
                    to={`/reservations/${item.id}`}
                    className="font-semibold text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    {item.code}
                  </Link>{" "}
                  <span className="text-ink">{item.guest.fullName}</span>
                </p>
                <p className="text-sm text-ink-soft">
                  Room{item.rooms.length === 1 ? "" : "s"}{" "}
                  {item.rooms.map((entry) => entry.room.roomNumber).join(", ")}
                </p>
                <p className="text-sm text-ink-soft">{note(item)}</p>
              </div>
              <div className="flex items-center gap-3">
                <ReservationStatusBadge status={item.status} />
                {onAction && (
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => onAction(item.id)}
                    className="min-h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:opacity-60"
                  >
                    {busyId === item.id ? "Saving…" : actionLabel}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function StaysPage() {
  const { user } = useAuth();
  const today = todayIso();

  // useCallback keeps the same function between renders (see the reservation detail page).
  const loadArrivals = useCallback(() => listArrivals(today), [today]);
  const arrivals = useLoad(loadArrivals);
  const inHouse = useLoad(listInHouse);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Convenience only: the backend decides who may check guests in or out.
  const canCheckIn = hasAnyPermission(user, ["stays.check_in"]);
  const canCheckOut = hasAnyPermission(user, ["stays.check_out"]);

  async function run(id: string, action: (reservationId: string) => Promise<void>) {
    setBusyId(id);
    setActionError(null);
    try {
      await action(id);
      arrivals.reload(); // show the new situation in both lists
      inHouse.reload();
    } catch (err) {
      // Show the server's own message, for example "Room 205 is not ready (occupied)."
      setActionError(err instanceof ApiError ? err.message : "That did not work. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader title="Check-in / out" description={`Today is ${formatDate(today)}.`} />
      <SampleDataNotice />

      {actionError && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {actionError}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <Section
          title="Arriving today"
          items={arrivals.data}
          loading={arrivals.loading}
          error={arrivals.error}
          reload={arrivals.reload}
          emptyText="No one is arriving today."
          note={stayingUntil}
          actionLabel="Check in"
          onAction={canCheckIn ? (id) => run(id, checkIn) : undefined}
          busyId={busyId}
        />
        <Section
          title="In the hotel"
          items={inHouse.data}
          loading={inHouse.loading}
          error={inHouse.error}
          reload={inHouse.reload}
          emptyText="No guests are checked in."
          note={(reservation) => departureNote(reservation, today)}
          actionLabel="Check out"
          onAction={canCheckOut ? (id) => run(id, checkOut) : undefined}
          busyId={busyId}
        />
      </div>
    </div>
  );
}