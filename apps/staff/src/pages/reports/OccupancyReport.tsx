import { useState } from "react";
import { listReservations } from "../../api/reservations";
import { listRooms } from "../../api/rooms";
import Button from "../../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../../components/FormField";
import StatBox from "../../components/StatBox";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../../components/tableStyles";
import { useLoad } from "../../hooks/useLoad";
import { formatDate } from "../../lib/formatDate";
import { checkRange, computeOccupancy, formatPercent } from "../../lib/occupancy";
import { daysFromTodayIso } from "../../lib/today";
import LoadingState from "../../components/LoadingState";

export default function OccupancyReport() {
  const reservations = useLoad(listReservations);
  const rooms = useLoad(listRooms);
  const [from, setFrom] = useState(() => daysFromTodayIso(-3));
  const [to, setTo] = useState(() => daysFromTodayIso(7));

  // Derived, not stored: the messages and the numbers follow the two date boxes.
  const errors = checkRange(from, to);
  const rangeOk = !errors.from && !errors.to;

  const loading = reservations.loading || rooms.loading;
  const error = reservations.error ?? rooms.error;

  function reloadAll() {
    reservations.reload();
    rooms.reload();
  }

  if (loading) {
    return (
      <LoadingState label="Loading report…" />
    );
  }

  if (error || !reservations.data || !rooms.data) {
    return (
      <div role="alert" className="rounded-xl border border-line bg-white p-6">
        <p className="text-sm text-danger">{error ?? "The report could not be loaded."}</p>
        <Button className="mt-3" onClick={reloadAll}>
          Try again
        </Button>
      </div>
    );
  }

  const result = rangeOk ? computeOccupancy(reservations.data, rooms.data.length, from, to) : null;

  return (
    <div>
      <div className="mb-4 grid max-w-xl gap-4 md:grid-cols-2">
        <FormField id="occ-from" label="From (first night)" error={errors.from}>
          <input
            {...fieldProps("occ-from", errors.from)}
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="occ-to" label="To (not included)" error={errors.to}>
          <input
            {...fieldProps("occ-to", errors.to)}
            type="date"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>

      {result && (
        <>
          <div className="mb-4 grid gap-4 md:grid-cols-3">
            <StatBox
              label="Occupancy"
              value={formatPercent(result.rate)}
              note={`${result.nights.length} nights, ${rooms.data.length} rooms`}
            />
            <StatBox label="Room-nights sold" value={String(result.soldTotal)} />
            <StatBox label="Room-nights available" value={String(result.availableTotal)} />
          </div>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Night</th>
                  <th scope="col" className={TH}>Rooms sold</th>
                  <th scope="col" className={TH}>Occupancy</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {result.nights.map((night) => (
                  <tr key={night.date} className="hover:bg-sidebar">
                    <td className={`${TD} whitespace-nowrap font-semibold text-ink`}>{formatDate(night.date)}</td>
                    <td className={`${TD} whitespace-nowrap text-ink-soft`}>
                      {night.sold} of {night.available}
                    </td>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-40 shrink-0 rounded-full bg-slate-100">
                          <div
                            className="h-2 rounded-full bg-blue-500"
                            style={{ width: `${Math.round(night.rate * 100)}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-ink">{formatPercent(night.rate)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 max-w-prose text-xs text-ink-soft">
            A night counts when a room is booked from its check-in date up to, but not including, its check-out
            date. Cancelled and no-show bookings are not counted. Whether rooms that are out of service count as
            available is TO BE CONFIRMED WITH HOTEL.
          </p>
        </>
      )}
    </div>
  );
}