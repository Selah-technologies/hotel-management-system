import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { listReservations } from "../api/reservations";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Avatar from "../components/Avatar";
import Button, { ButtonLink } from "../components/Button";
import { INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import ReservationStatusBadge, { reservationStatusLabel } from "../components/ReservationStatusBadge";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { describeGuests } from "../lib/describeGuests";
import { describeNights, formatStayRange } from "../lib/formatStay";
import { latestCheckOut } from "../lib/stayDates";
import { RESERVATION_STATUSES } from "../types/reservations";
import type { ReservationRoom, ReservationStatus } from "../types/reservations";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

// A reservation can have several rooms with their own dates: show the earliest check-in
// and the latest check-out. "YYYY-MM-DD" strings sort correctly as plain text.
function stayOf(rooms: ReservationRoom[]): { range: string; nights: string } | null {
  if (rooms.length === 0) return null;
  const from = rooms.map((item) => item.checkInDate).sort().at(0) ?? "";
  const to = latestCheckOut(rooms);
  return { range: formatStayRange(from, to), nights: describeNights(from, to) };
}

export default function ReservationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(listReservations);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReservationStatus | "ALL">("ALL");

  const canCreate = hasAnyPermission(user, ["reservations.create"]);
  const reservations = data ?? [];
  const needle = query.trim().toLowerCase();
  // The visible list is worked out from the data and the two inputs on every render.
  // It is not stored in state, so it can never be out of date.
  const visible = reservations.filter(
    (item) =>
      (status === "ALL" || item.status === status) &&
      (needle === "" ||
        item.code.toLowerCase().includes(needle) ||
        item.guest.fullName.toLowerCase().includes(needle)),
  );
  const filtering = needle !== "" || status !== "ALL";

  return (
    <div>
      <PageHeader
        title="Reservations"
        description="Find a reservation by code or guest name."
        actions={
          canCreate ? <ButtonLink to="/reservations/new">New reservation</ButtonLink> : undefined
        }
      />
      <SampleDataNotice />

      {loading && (
        <LoadingState label="Loading reservations…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end">
            <div className="md:w-80">
              <label htmlFor="search" className="block text-sm font-semibold text-ink">
                Search
              </label>
              <div className="mt-1">
                <input
                  id="search"
                  type="search"
                  placeholder="Code or guest name"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-ink">
                Status
              </label>
              <div className="mt-1">
                <select
                  id="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as ReservationStatus | "ALL")}
                  className={INPUT_CLASS}
                >
                  <option value="ALL">All statuses</option>
                  {RESERVATION_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {reservationStatusLabel(value)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p role="status" className="mb-2 text-sm text-ink-soft">
            Showing {visible.length} of {reservations.length} reservations
          </p>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Code</th>
                  <th scope="col" className={TH}>Guest</th>
                  <th scope="col" className={TH}>Rooms</th>
                  <th scope="col" className={TH}>Stay</th>
                  <th scope="col" className={TH}>People</th>
                  <th scope="col" className={TH}>Status</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                      <EmptyState
  title={filtering ? "No reservations match your search." : "No reservations yet."}
  hint={filtering ? "Try a different search or clear the filters." : "New reservations appear here."}
>
  {!filtering && canCreate ? <ButtonLink to="/reservations/new">New reservation</ButtonLink> : null}
</EmptyState>
                      {filtering && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="mt-3"
                          onClick={() => {
                            setQuery("");
                            setStatus("ALL");
                          }}
                        >
                          Clear search and filter
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => {
                    const stay = stayOf(item.rooms);
                    return (
                      <tr
                        key={item.id}
                        // A mouse convenience: click anywhere on the row. Keyboard users use the code link.
                        onClick={(event) => {
                          if ((event.target as HTMLElement).closest("a")) return; // the link does its own job
                          navigate(`/reservations/${item.id}`);
                        }}
                        className="cursor-pointer hover:bg-sidebar"
                      >
                        <td className={TD}>
                          <Link
                            to={`/reservations/${item.id}`}
                            className="font-semibold text-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            {item.code}
                          </Link>
                        </td>
                        <td className={`${TD} font-medium text-ink`}>
                          <span className="flex items-center gap-2.5">
                            <Avatar name={item.guest.fullName} />
                            {item.guest.fullName}
                          </span>
                        </td>
                        <td className={TD}>
                          <RoomChip>
                            {item.rooms.map((entry) => entry.room.roomNumber).join(", ")}
                          </RoomChip>
                        </td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {stay ? (
                            <>
                              <span className="block text-ink">{stay.range}</span>
                              <span className="block text-xs text-ink-soft">{stay.nights}</span>
                            </>
                          ) : (
                            <span className="text-ink-soft">—</span>
                          )}
                        </td>
                        <td className={`${TD} text-ink-soft`}>
                          {describeGuests(item.adults, item.children)}
                        </td>
                        <td className={TD}>
                          <ReservationStatusBadge status={item.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}