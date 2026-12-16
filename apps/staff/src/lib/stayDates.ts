import type { ReservationRoom } from "../types/reservations";

// The latest check-out date among a reservation's rooms ("YYYY-MM-DD" sorts correctly as text).
export function latestCheckOut(rooms: ReservationRoom[]): string {
  return rooms.map((entry) => entry.checkOutDate).sort().at(-1) ?? "";
}