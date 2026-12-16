import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../api/client";
import { cancelReservation, getReservation } from "../api/reservations";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import ReservationStatusBadge from "../components/ReservationStatusBadge";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { CARD } from "../components/cardStyles";
import { describeGuests } from "../lib/describeGuests";
import { formatDate } from "../lib/formatDate";
import { describeNights, formatStayRange } from "../lib/formatStay";
import { latestCheckOut } from "../lib/stayDates";
import LoadingState from "../components/LoadingState";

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
    <Link
      to="/reservations"
      className="mb-4 inline-block text-sm text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      Back to Reservations
    </Link>
  );

  if (loading) {
    return (
      <div>
        {backLink}
        <LoadingState label="Loading reservation…" />
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div>
        {backLink}
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error ?? "Reservation not found."}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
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

  // The whole stay: the earliest check-in to the latest check-out over all rooms.
  const stayFrom = reservation.rooms.map((entry) => entry.checkInDate).sort().at(0) ?? "";
  const stayTo = latestCheckOut(reservation.rooms);

  return (
    <div>
      {backLink}
      <PageHeader
        title={reservation.guest.fullName}
        description={`Reservation ${reservation.code}`}
        actions={
          canCancel && !confirming ? (
            <Button variant="danger" className="border border-danger" onClick={() => setConfirming(true)}>
              Cancel reservation
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {/* The stay at a glance: arrive, how long, leave, and where the booking stands. */}
      {stayFrom !== "" && stayTo !== "" ? (
        <section
          aria-label="Stay"
          className={`${CARD} mb-4 grid gap-5 border-l-4 border-l-brass p-5 md:grid-cols-[1fr_auto_1fr_auto] md:items-center md:gap-8 md:p-6`}
        >
          <div>
            <p className="text-xs font-semibold tracking-wide text-ink-soft">Check-in</p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">{formatDate(stayFrom)}</p>
          </div>
          <div aria-hidden="true" className="flex items-center gap-2">
            <span className="hidden h-px w-8 bg-line md:block" />
            <span className="rounded-full bg-brass-soft px-3 py-1 text-xs font-semibold text-ink">
              {describeNights(stayFrom, stayTo)}
            </span>
            <span className="hidden h-px w-8 bg-line md:block" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-ink-soft">Check-out</p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">{formatDate(stayTo)}</p>
          </div>
          <div className="md:text-right">
            <ReservationStatusBadge status={reservation.status} />
            <p className="mt-2 text-sm text-ink-soft">{describeGuests(reservation.adults, reservation.children)}</p>
          </div>
        </section>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Rooms">
          <ul className="space-y-2 text-sm">
            {reservation.rooms.map((entry) => (
              <li
                key={entry.room.roomNumber}
                className="flex items-center justify-between gap-4 rounded-lg border border-line bg-sidebar px-3 py-2.5"
              >
                <RoomChip>{entry.room.roomNumber}</RoomChip>
                <span className="text-right text-ink-soft">
                  {formatStayRange(entry.checkInDate, entry.checkOutDate)}
                  <span className="block text-xs">{describeNights(entry.checkInDate, entry.checkOutDate)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Details">
          <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 text-sm">
            <dt className="text-ink-soft">Guest</dt>
            <dd className="font-semibold text-ink">{reservation.guest.fullName}</dd>
            <dt className="text-ink-soft">People</dt>
            <dd className="text-ink">{describeGuests(reservation.adults, reservation.children)}</dd>
            <dt className="text-ink-soft">Requests</dt>
            <dd className="text-ink">{reservation.specialRequests ? reservation.specialRequests : "None"}</dd>
            {reservation.status === "CANCELLED" && reservation.cancellationReason ? (
              <>
                <dt className="text-ink-soft">Cancelled because</dt>
                <dd className="text-ink">{reservation.cancellationReason}</dd>
              </>
            ) : null}
          </dl>
        </Panel>
      </div>

      {canCancel && confirming && (
        <form onSubmit={handleCancel} className="mt-4 max-w-2xl rounded-xl border border-red-300 bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-ink">Cancel this reservation?</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Cancellation fees and refunds are not handled here yet (TO BE CONFIRMED WITH HOTEL).
          </p>
          <div className="mt-4">
            <FormField id="reason" label="Reason for cancelling">
              <textarea
                {...fieldProps("reason")}
                rows={3}
                required
                autoFocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>
          {actionError && (
            <p role="alert" className="mt-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
              {actionError}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="danger"
              className="border border-danger"
              disabled={saving || reason.trim() === ""}
            >
              {saving ? "Cancelling…" : "Confirm cancellation"}
            </Button>
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => {
                setConfirming(false);
                setActionError(null);
              }}
            >
              Keep reservation
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}