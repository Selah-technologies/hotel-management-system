// Shape ASSUMED from the handbook data model (Reservation and ReservationRoom).
// The real GET /api/staff/reservations response is TO BE CONFIRMED WITH MEMBER 2 at integration time.

export const RESERVATION_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "CHECKED_OUT",
  "CANCELLED",
  "NO_SHOW",
] as const;

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export type ReservationRoom = {
  room: { roomNumber: string };
  checkInDate: string; // "YYYY-MM-DD", a date with no time of day
  checkOutDate: string; // "YYYY-MM-DD"
};

export type Reservation = {
  id: string;
  code: string;
  status: ReservationStatus;
  adults: number;
  children: number;
  guest: { fullName: string };
  specialRequests?: string | null; // "?" means the field may be missing
  cancellationReason?: string | null;
  rooms: ReservationRoom[];
};

// Request body for POST /api/staff/reservations (handbook Chapter 19: "Walk-in or phone booking").
// Every field name here is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
// The handbook's example uses roomId, checkInDate, checkOutDate, adults and children.
export type CreateReservationInput = {
  guestName: string;
  phone?: string | undefined;
  email?: string | undefined;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  specialRequests?: string | undefined;
};