import type { Reservation } from "../types/reservations";

// The longest range the screen will calculate. My own limit so the table stays readable.
export const MAX_RANGE_NIGHTS = 92;

export type NightRow = {
  date: string; // "YYYY-MM-DD"
  sold: number; // rooms booked that night
  available: number; // rooms the hotel could sell that night
  rate: number; // sold divided by available, from 0 to 1
};

export type OccupancyResult = {
  nights: NightRow[];
  soldTotal: number;
  availableTotal: number;
  rate: number;
};

// "2026-12-04" plus 1 day is "2026-12-05". Uses UTC so a time zone never shifts the date.
export function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Every night from `from` up to, but not including, `to` (the handbook's "half-open" range).
export function nightsInRange(from: string, to: string): string[] {
  const nights: string[] = [];
  let day = from;
  while (day < to && nights.length <= MAX_RANGE_NIGHTS) {
    nights.push(day);
    day = addDaysIso(day, 1);
  }
  return nights;
}

// Friendly messages for the two date boxes. Empty means the range is fine.
export function checkRange(from: string, to: string): { from?: string; to?: string } {
  const errors: { from?: string; to?: string } = {};
  if (from === "") errors.from = "Choose the first night.";
  if (to === "") {
    errors.to = "Choose the end date.";
  } else if (from !== "" && to <= from) {
    errors.to = "The end date must be after the first night.";
  } else if (from !== "" && nightsInRange(from, to).length > MAX_RANGE_NIGHTS) {
    errors.to = `Choose a range of at most ${MAX_RANGE_NIGHTS} nights.`;
  }
  return errors;
}

// Cancelled and no-show bookings are not counted, as in the handbook's occupancy query (Chapter 27).
// Whether PENDING bookings should count is TO BE CONFIRMED WITH HOTEL.
function isCounted(status: Reservation["status"]): boolean {
  return status !== "CANCELLED" && status !== "NO_SHOW";
}

// Occupancy rate = occupied room-nights divided by available room-nights (handbook Chapter 27).
// A room is "occupied" on a night when check-in <= night < check-out.
export function computeOccupancy(
  reservations: Reservation[],
  totalRooms: number,
  from: string,
  to: string,
): OccupancyResult {
  const lines = reservations.filter((item) => isCounted(item.status)).flatMap((item) => item.rooms);
  const nights: NightRow[] = nightsInRange(from, to).map((date) => {
    const sold = lines.filter((line) => line.checkInDate <= date && line.checkOutDate > date).length;
    return { date, sold, available: totalRooms, rate: totalRooms === 0 ? 0 : sold / totalRooms };
  });
  const soldTotal = nights.reduce((sum, night) => sum + night.sold, 0);
  const availableTotal = totalRooms * nights.length;
  return { nights, soldTotal, availableTotal, rate: availableTotal === 0 ? 0 : soldTotal / availableTotal };
}

// 0.7 becomes "70%".
export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}