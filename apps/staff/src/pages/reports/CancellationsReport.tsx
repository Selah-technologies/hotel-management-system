import { Link } from "react-router";
import { listReservations } from "../../api/reservations";
import { hasAnyPermission } from "../../auth/permissions";
import { useAuth } from "../../auth/useAuth";
import Button from "../../components/Button";
import ReservationStatusBadge from "../../components/ReservationStatusBadge";
import StatBox from "../../components/StatBox";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../../components/tableStyles";
import { useLoad } from "../../hooks/useLoad";
import { formatStayRange } from "../../lib/formatStay";
import { formatPercent } from "../../lib/occupancy";
import type { Reservation } from "../../types/reservations";
import LoadingState from "../../components/LoadingState";

// First check-in to last check-out over all rooms of the reservation.
function stayOf(reservation: Reservation): string {
  const checkIns = reservation.rooms.map((entry) => entry.checkInDate).sort();
  const checkOuts = reservation.rooms.map((entry) => entry.checkOutDate).sort();
  const first = checkIns[0];
  const last = checkOuts[checkOuts.length - 1];
  return first && last ? formatStayRange(first, last) : "—";
}

export default function CancellationsReport() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useLoad(listReservations);
  const canOpen = hasAnyPermission(user, ["reservations.view"]);

  if (loading) {
    return (
      <LoadingState label="Loading report…" />
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="rounded-xl border border-line bg-white p-6">
        <p className="text-sm text-danger">{error ?? "The report could not be loaded."}</p>
        <Button className="mt-3" onClick={reload}>
          Try again
        </Button>
      </div>
    );
  }

  const rows = data.filter((item) => item.status === "CANCELLED" || item.status === "NO_SHOW");
  const cancelled = rows.filter((item) => item.status === "CANCELLED").length;
  const noShows = rows.length - cancelled;
  const share = data.length === 0 ? "0%" : formatPercent(rows.length / data.length);

  return (
    <div>
      <div className="mb-4 grid gap-4 md:grid-cols-3">
        <StatBox label="Cancelled" value={String(cancelled)} />
        <StatBox label="No-shows" value={String(noShows)} />
        <StatBox label="Share of all reservations" value={share} note={`${rows.length} of ${data.length}`} />
      </div>

      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <thead className={THEAD}>
            <tr>
              <th scope="col" className={TH}>Reservation</th>
              <th scope="col" className={TH}>Guest</th>
              <th scope="col" className={TH}>Status</th>
              <th scope="col" className={TH}>Stay</th>
              <th scope="col" className={TH}>Reason</th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">
                  No cancellations or no-shows.
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr key={item.id} className="hover:bg-sidebar">
                  <td className={`${TD} whitespace-nowrap font-semibold text-ink`}>
                    {canOpen ? (
                      <Link
                        to={`/reservations/${item.id}`}
                        className="underline outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {item.code}
                      </Link>
                    ) : (
                      item.code
                    )}
                  </td>
                  <td className={TD}>{item.guest.fullName}</td>
                  <td className={TD}>
                    <ReservationStatusBadge status={item.status} />
                  </td>
                  <td className={`${TD} whitespace-nowrap text-ink-soft`}>{stayOf(item)}</td>
                  <td className={`${TD} text-ink-soft`}>{item.cancellationReason ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 max-w-prose text-xs text-ink-soft">
        There is no date range because a reservation does not record when it was cancelled in our data. TO BE
        CONFIRMED WITH MEMBER 2.
      </p>
    </div>
  );
}