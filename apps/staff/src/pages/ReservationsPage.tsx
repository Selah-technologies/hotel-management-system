import { useState } from "react";
import { Link } from "react-router";
import PageHeader from "../components/PageHeader";
import ReservationStatusBadge, { reservationStatusLabel } from "../components/ReservationStatusBadge";
import SampleDataNotice from "../components/SampleDataNotice";
import { listReservations } from "../api/reservations";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import { useLoad } from "../hooks/useLoad";
import { describeGuests } from "../lib/describeGuests";
import { formatDate } from "../lib/formatDate";
import { RESERVATION_STATUSES } from "../types/reservations";
import type { ReservationRoom, ReservationStatus } from "../types/reservations";

// A reservation can have several rooms with their own dates: show the earliest check-in
// and the latest check-out. "YYYY-MM-DD" strings sort correctly as plain text.
function stayRange(rooms: ReservationRoom[]): string {
  if (rooms.length === 0) return "—";
  const checkIns = rooms.map((item) => item.checkInDate).sort();
  const checkOuts = rooms.map((item) => item.checkOutDate).sort();
  return `${formatDate(checkIns[0])} to ${formatDate(checkOuts[checkOuts.length - 1])}`;
}

export default function ReservationsPage() {
  const { user } = useAuth();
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

  return (
    <div>
      <PageHeader title="Reservations" description="Find a reservation by code or guest name." />
      <SampleDataNotice />

      {canCreate && (
        <div className="mb-4">
          <Link
            to="/reservations/new"
            className="inline-block rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            New reservation
          </Link>
        </div>
      )}

      {loading && (
        <p role="status" className="text-sm text-ink-soft">
          Loading reservations…
        </p>
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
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

      {!loading && !error && (
        <>
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-end">
            <div className="md:w-80">
              <label htmlFor="search" className="block text-sm font-semibold text-ink">
                Search
              </label>
              <input
                id="search"
                type="search"
                placeholder="Code or guest name"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-semibold text-ink">
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(event) => setStatus(event.target.value as ReservationStatus | "ALL")}
                className="mt-1 block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ink"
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

          <p role="status" className="mb-2 text-sm text-ink-soft">
            Showing {visible.length} of {reservations.length} reservations
          </p>

          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-night text-white">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Guest</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Rooms</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stay</th>
                  <th scope="col" className="px-4 py-3 font-semibold">People</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">
                      No reservations match your search.
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-semibold">
                        <Link
                          to={`/reservations/${item.id}`}
                          className="text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                          {item.code}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-ink">{item.guest.fullName}</td>
                      <td className="px-4 py-3 text-ink-soft">
                        {item.rooms.map((entry) => entry.room.roomNumber).join(", ")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink-soft">
                        {stayRange(item.rooms)}
                      </td>
                      <td className="px-4 py-3 text-ink-soft">
                        {describeGuests(item.adults, item.children)}
                      </td>
                      <td className="px-4 py-3">
                        <ReservationStatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}