// Shapes ASSUMED from the handbook data model (Reservation and ReservationRoom), using the same
// field names as the staff app (apps/staff/src/types/reservations.ts) where they overlap.
// The real GET /api/me/reservations response is TO BE CONFIRMED WITH MEMBER 2.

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
  room: { roomNumber: string; roomType?: { name: string } }; // roomType is ASSUMED, the page needs the name
  checkInDate: string; // "YYYY-MM-DD", a date with no time of day
  checkOutDate: string; // "YYYY-MM-DD"
};

export type Reservation = {
  id: string;
  code: string;
  status: ReservationStatus;
  adults: number;
  children: number;
  specialRequests?: string | null; // "?" means the field may be missing
  cancellationReason?: string | null;
  rooms: ReservationRoom[];
  totalAmount?: number | null; // ASSUMED. Calculated by the backend, the web app only shows it
  paymentStatus?: string | null; // ASSUMED. The backend decides it
  createdAt?: string; // a date and time as text
};

// Request body for POST /api/me/reservations (handbook Chapter 22 example).
// The page never sends a customer id or a price: the backend knows who is logged in and what a room costs.
export type CreateReservationInput = {
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  specialRequests?: string | undefined;
};