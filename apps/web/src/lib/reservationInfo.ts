import type { Reservation } from "../types/reservations";

// A customer booking has one room in the MVP, so the stay is described by the first room.
// (The handbook allows several rooms per reservation. Showing them all is a later feature.)
export function stayOf(r: Reservation) {
  const first = r.rooms[0];
  return {
    checkInDate: first?.checkInDate ?? "",
    checkOutDate: first?.checkOutDate ?? "",
    roomName: first?.room.roomType?.name ?? "Room",
    roomNumber: first?.room.roomNumber ?? "",
  };
}

// Splits "current" from "past" bookings (requirement FR-05). Display only: the status comes from the API.
export function isUpcoming(r: Reservation, today: string): boolean {
  if (r.status !== "CONFIRMED" && r.status !== "PENDING" && r.status !== "CHECKED_IN") return false;
  return stayOf(r).checkOutDate >= today;
}
