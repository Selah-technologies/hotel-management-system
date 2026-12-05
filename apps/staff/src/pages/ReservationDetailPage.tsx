import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../api/client";
import { cancelReservation, getReservation } from "../api/reservations";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import ReservationStatusBadge from "../components/ReservationStatusBadge";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { describeGuests } from "../lib/describeGuests";
import { formatDate } from "../lib/formatDate";

export default function ReservationDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();

  // useCallback keeps the same function between renders. Without it, useLoad would see a
  // "new" loader on every render and load again and again, forever.
  const load = useCallback(() => getReservation(id), [id]);
  const { data: reservation, loading, error, reload } = useLoad(load);

  const [confirming, setConfirming] = useState(false); // is the cancel form open?
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const backLink = (
    <Link to="/reservations" className="mb-4 inline-block text-sm text-ink underline">
      Back to Reservations
    </Link>
  );

  if (loading) {
    return (
      <div>
        {backLink}
        <p role="status" className="text-sm text-ink-soft">
          Loading reservation…
        </p>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div>
        {backLink}
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error ?? "Reservation not found."}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Convenience only: the backend decides who may cancel and when.
  // Open reservations only: TO BE CONFIRMED WITH MEMBER 2 (the status diagram is an image).
  const canCancel =
    hasAnyPermission(user, ["reservations.cancel"]) &&
    (reservation.status === "PENDING" || reservation.status === "CONFIRMED");

  async function handleCancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActionError(null);
    setSaving(true);
    try {
      await cancelReservation(id, reason.trim());
      setConfirming(false);
      setReason("");
      reload(); // load the reservation again to show its new status
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not cancel. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {backLink}
      <PageHeader
        title={`Reservation ${reservation.code}`}
        description={reservation.guest.fullName}
      />
      <SampleDataNotice />

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Summary">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 text-sm">
            <dt className="text-ink-soft">Status</dt>
            <dd>
              <ReservationStatusBadge status={reservation.status} />
            </dd>
            <dt className="text-ink-soft">Guest</dt>
            <dd className="text-ink">{reservation.guest.fullName}</dd>
            <dt className="text-ink-soft">People</dt>
            <dd className="text-ink">{describeGuests(reservation.adults, reservation.children)}</dd>
            {reservation.specialRequests ? (
              <>
                <dt className="text-ink-soft">Requests</dt>
                <dd className="text-ink">{reservation.specialRequests}</dd>
              </>
            ) : null}
            {reservation.status === "CANCELLED" && reservation.cancellationReason ? (
              <>
                <dt className="text-ink-soft">Cancelled because</dt>
                <dd className="text-ink">{reservation.cancellationReason}</dd>
              </>
            ) : null}
          </dl>
        </Panel>

        <Panel title="Rooms">
          <ul className="divide-y divide-line text-sm">
            {reservation.rooms.map((entry) => (
              <li key={entry.room.roomNumber} className="flex justify-between gap-4 py-2">
                <span className="font-semibold text-ink">Room {entry.room.roomNumber}</span>
                <span className="text-ink-soft">
                  {formatDate(entry.checkInDate)} to {formatDate(entry.checkOutDate)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {canCancel && (
        <div className="mt-4">
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg border border-danger bg-white px-4 py-2 text-sm font-semibold text-danger outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
            >
              Cancel reservation
            </button>
          ) : (
            <form onSubmit={handleCancel} className="rounded-xl border border-line bg-white p-6">
              <h2 className="text-base font-semibold text-ink">Cancel this reservation?</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Cancellation fees and refunds are not handled here yet (TO BE CONFIRMED WITH HOTEL).
              </p>
              <label htmlFor="reason" className="mt-4 block text-sm font-semibold text-ink">
                Reason for cancelling
              </label>
              <textarea
                id="reason"
                rows={3}
                required
                autoFocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ink"
              />
              {actionError && (
                <p role="alert" className="mt-3 text-sm text-danger">
                  {actionError}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving || reason.trim() === ""}
                  className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {saving ? "Cancelling…" : "Confirm cancellation"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setConfirming(false);
                    setActionError(null);
                  }}
                  className="rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
                >
                  Keep reservation
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}