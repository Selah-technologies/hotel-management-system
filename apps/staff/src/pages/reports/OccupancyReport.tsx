import { useState } from "react";
import { listReservations } from "../../api/reservations";
import { listRooms } from "../../api/rooms";
import Button from "../../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../../components/FormField";
import Panel from "../../components/Panel";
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

          <div className="mb-4">
            <Panel title="Occupancy by night">
              <div
                role="img"
                aria-label={`Bar chart: occupancy for each of ${result.nights.length} nights. The table below has the same numbers.`}
                className="relative flex h-40 items-end gap-1 border-b border-line"
              >
                {/* Guide lines at 100% and 50%. */}
                <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-dashed border-line" />
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
                {result.nights.map((night) => (
                  <div
                    key={night.date}
                    title={`${formatDate(night.date)}: ${night.sold} of ${night.available} rooms (${formatPercent(night.rate)})`}
                    className="relative flex h-full min-w-0 flex-1 items-end"
                  >
                    <div
                      className="w-full rounded-t bg-brand/80 transition-colors hover:bg-brass"
                      style={{ height: `${Math.max(2, Math.round(night.rate * 100))}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-xs text-ink-soft">
                <span>{formatDate(result.nights[0]?.date ?? from)}</span>
                <span>100% = every room sold</span>
                <span>{formatDate(result.nights[result.nights.length - 1]?.date ?? to)}</span>
              </div>
            </Panel>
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
                      <span className="tabular-nums text-ink">{formatPercent(night.rate)}</span>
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