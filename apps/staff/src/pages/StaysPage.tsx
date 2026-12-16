import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../api/client";
import { checkIn, checkOut, listArrivals, listInHouse } from "../api/stays";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import ReservationStatusBadge from "../components/ReservationStatusBadge";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { formatDate } from "../lib/formatDate";
import { latestCheckOut } from "../lib/stayDates";
import { todayIso } from "../lib/today";
import type { Reservation } from "../types/reservations";
import LoadingState from "../components/LoadingState";

function checkOutDateNote(reservation: Reservation): string {
  const out = latestCheckOut(reservation.rooms);
  return out === "" ? "" : `Check-out date: ${formatDate(out)}`;
}

function departureNote(reservation: Reservation, today: string): string {
  const out = latestCheckOut(reservation.rooms);
  if (out === "") return "";
  if (out < today) return `Overdue check-out: was due ${formatDate(out)}`;
  return `Check-out date: ${formatDate(out)}`;
}
type SectionProps = {
  title: string;
  items: Reservation[] | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  emptyText: string;
  note: (reservation: Reservation) => string;
  isUrgent?: (reservation: Reservation) => boolean; // true for guests who are late
  actionLabel: string;
  actionVariant: "primary" | "secondary";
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
  isUrgent,
  actionLabel,
  actionVariant,
  onAction,
  busyId,
}: SectionProps) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold text-ink">
        {title}
        {items && !error && (
          <span className="rounded-full bg-sidebar px-2 py-0.5 text-xs font-semibold text-ink-soft">
            {items.length}
          </span>
        )}
      </h2>

      {loading && (
        <LoadingState label="Loading…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && items && items.length === 0 && (
        <p className="rounded-xl border border-line bg-white p-4 text-sm text-ink-soft">{emptyText}</p>
      )}

      {!loading && !error && items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((item) => {
            const urgent = isUrgent ? isUrgent(item) : false;
            return (
              <li
                key={item.id}
                className={`flex flex-col gap-3 rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(11,61,62,0.06)] sm:flex-row sm:items-center ${
                  urgent ? "border-red-300" : "border-line"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <Avatar name={item.guest.fullName} className="size-10 text-sm" />
                  <RoomChip>{item.rooms.map((entry) => entry.room.roomNumber).join(", ")}</RoomChip>
                  <div className="min-w-0">
                    <Link
                      to={`/reservations/${item.id}`}
                      className="block truncate font-semibold text-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      {item.guest.fullName}
                    </Link>
                    <p className="flex items-center gap-2 text-xs text-ink-soft">
                      {item.code}
                      <ReservationStatusBadge status={item.status} />
                    </p>
                    <p className={`text-sm ${urgent ? "font-semibold text-danger" : "text-ink-soft"}`}>
                      {note(item)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:justify-end">
                  {onAction && (
                    <Button
                      variant={actionVariant}
                      disabled={busyId !== null}
                      onClick={() => onAction(item.id)}
                    >
                      {busyId === item.id ? "Saving…" : actionLabel}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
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

  // Worked out on every render: guests leaving first (and any overdue ones) come first.
  // "YYYY-MM-DD" text sorts in date order.
  const inHouseSorted =
    inHouse.data === null
      ? null
      : [...inHouse.data].sort((a, b) => latestCheckOut(a.rooms).localeCompare(latestCheckOut(b.rooms)));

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
           <PageHeader title="Check-in / out" description="Guests arriving and leaving today." />
      <SampleDataNotice />

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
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
                   note={checkOutDateNote}
          actionLabel="Check in"
          actionVariant="primary"
          onAction={canCheckIn ? (id) => run(id, checkIn) : undefined}
          busyId={busyId}
        />
        <Section
          title="In the hotel"
          items={inHouseSorted}
          loading={inHouse.loading}
          error={inHouse.error}
          reload={inHouse.reload}
          emptyText="No guests are checked in."
          note={(reservation) => departureNote(reservation, today)}
          isUrgent={(reservation) => {
            const out = latestCheckOut(reservation.rooms);
            return out !== "" && out < today;
          }}
          actionLabel="Check out"
          actionVariant="secondary"
          onAction={canCheckOut ? (id) => run(id, checkOut) : undefined}
          busyId={busyId}
        />
      </div>
    </div>
  );
}