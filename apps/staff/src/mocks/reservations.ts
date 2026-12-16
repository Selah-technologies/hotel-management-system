import { ApiError } from "../api/client";
import type { CreateReservationInput, Reservation, ReservationRoom } from "../types/reservations";
import { sampleIsRoomBlocked } from "./maintenance";
import { sampleListRooms } from "./rooms";

// SAMPLE DATA ONLY. Not the hotel's real guests, codes or rooms.
// Dates are relative to today so a demo always shows arrivals and departures for today.
// Uses the browser's clock; the hotel's time zone is TO BE CONFIRMED WITH HOTEL.

function daysFromToday(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const room = (roomNumber: string, inDays: number, outDays: number): ReservationRoom => ({
  room: { roomNumber },
  checkInDate: daysFromToday(inDays),
  checkOutDate: daysFromToday(outDays),
});

export const SAMPLE_RESERVATIONS: Reservation[] = [
  { id: "res-1", code: "SAMP0001", status: "CONFIRMED", adults: 2, children: 0, guest: { fullName: "Sample guest 1" }, specialRequests: "Sample request.", rooms: [room("101", 0, 2)] },
  { id: "res-2", code: "SAMP0002", status: "CHECKED_IN", adults: 1, children: 0, guest: { fullName: "Sample guest 2" }, rooms: [room("102", -2, 0)] },
  { id: "res-3", code: "SAMP0003", status: "CHECKED_IN", adults: 2, children: 1, guest: { fullName: "Sample guest 3" }, rooms: [room("202", -1, 2)] },
  { id: "res-4", code: "SAMP0004", status: "CONFIRMED", adults: 1, children: 0, guest: { fullName: "Sample guest 4" }, rooms: [room("201", 1, 4)] },
  { id: "res-5", code: "SAMP0005", status: "PENDING", adults: 2, children: 0, guest: { fullName: "Sample guest 5" }, rooms: [room("203", 5, 7)] },
  { id: "res-6", code: "SAMP0006", status: "CHECKED_OUT", adults: 1, children: 0, guest: { fullName: "Sample guest 6" }, rooms: [room("103", -4, -1)] },
  { id: "res-7", code: "SAMP0007", status: "CANCELLED", adults: 2, children: 0, guest: { fullName: "Sample guest 7" }, cancellationReason: "Sample reason.", rooms: [room("204", 2, 3)] },
  { id: "res-8", code: "SAMP0008", status: "NO_SHOW", adults: 1, children: 0, guest: { fullName: "Sample guest 8" }, rooms: [room("104", -1, 1)] },
  { id: "res-9", code: "SAMP0009", status: "CONFIRMED", adults: 4, children: 2, guest: { fullName: "Sample guest 9" }, rooms: [room("205", 0, 1), room("204", 0, 1)] },
];

// The sample "database". Cancelling and creating change it, so the list and the detail page agree.
let store: Reservation[] = SAMPLE_RESERVATIONS;

export function sampleList(): Reservation[] {
  return store;
}

export function sampleGet(id: string): Reservation {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "RESERVATION_NOT_FOUND", "Reservation not found.");
  return found;
}

// Imitates the backend rule that only an open reservation can be cancelled.
// The error code name is made up for sample mode.
export function sampleCancel(id: string, reason: string): void {
  const found = sampleGet(id);
  if (found.status !== "PENDING" && found.status !== "CONFIRMED") {
    throw new ApiError(422, "INVALID_RESERVATION_STATE", "This reservation can no longer be cancelled.");
  }
  store = store.map(
    (item): Reservation =>
      item.id === id ? { ...item, status: "CANCELLED", cancellationReason: reason } : item,
  );
}

// Used by the sample check-in and check-out in mocks/stays.ts.
// Reservation["status"] means "whatever type the status field of a Reservation has".
export function sampleSetStatus(id: string, status: Reservation["status"]): void {
  store = store.map((item): Reservation => (item.id === id ? { ...item, status } : item));
}

// Statuses that still hold a room (cancelled, no-show and checked-out ones do not).
const ACTIVE_STATUSES: Reservation["status"][] = ["PENDING", "CONFIRMED", "CHECKED_IN"];

// Active reservations for a room that overlap the given dates (no end date = open-ended).
// Same test as the handbook's "reservations affected by a block" SQL.
export function sampleReservationsOverlapping(
  roomNumber: string,
  from: string,
  until: string | null,
): Reservation[] {
  const end = until ?? "9999-12-31";
  return store.filter(
    (item) =>
      ACTIVE_STATUSES.includes(item.status) &&
      item.rooms.some(
        (entry) =>
          entry.room.roomNumber === roomNumber &&
          entry.checkInDate < end &&
          entry.checkOutDate > from,
      ),
  );
}

// Imitates the backend: BR-04 (check-out after check-in), BR-01 (no overlapping bookings)
// and BR-02 (no booking on dates blocked for maintenance).
// The overlap test is the one in the handbook's SQL. Same-day turnover is allowed.
// The error code names and the CONFIRMED status of a new booking are ASSUMED.
export function sampleCreate(input: CreateReservationInput): Reservation {
  if (input.checkOutDate <= input.checkInDate) {
    throw new ApiError(400, "VALIDATION_ERROR", "Check-out date must be after check-in date.");
  }
  const chosenRoom = sampleListRooms().find((item) => item.id === input.roomId);
  if (!chosenRoom) throw new ApiError(404, "ROOM_NOT_FOUND", "Room not found.");

  const clash = store.some(
    (item) =>
      ACTIVE_STATUSES.includes(item.status) &&
      item.rooms.some(
        (entry) =>
          entry.room.roomNumber === chosenRoom.roomNumber &&
          entry.checkInDate < input.checkOutDate &&
          entry.checkOutDate > input.checkInDate,
      ),
  );
  if (clash) {
    throw new ApiError(
      409,
      "ROOM_UNAVAILABLE",
      `Room ${chosenRoom.roomNumber} is already booked for these dates.`,
    );
  }
  if (sampleIsRoomBlocked(chosenRoom.roomNumber, input.checkInDate, input.checkOutDate)) {
    throw new ApiError(
      409,
      "ROOM_UNAVAILABLE",
      `Room ${chosenRoom.roomNumber} is blocked for maintenance on these dates.`,
    );
  }

  const number = store.length + 1;
  const created: Reservation = {
    id: `res-${number}`,
    code: `SAMP${String(number).padStart(4, "0")}`,
    status: "CONFIRMED",
    adults: input.adults,
    children: input.children,
    guest: { fullName: input.guestName },
    specialRequests: input.specialRequests ?? null,
    rooms: [
      {
        room: { roomNumber: chosenRoom.roomNumber },
        checkInDate: input.checkInDate,
        checkOutDate: input.checkOutDate,
      },
    ],
  };
  store = [...store, created];
  return created;
}