import type { RoomType } from "./roomTypes";

// One line of the availability results, as in the handbook wireframe: a room type that is free for
// the dates, with "N rooms left", the price per night and the total.
// The handbook only says GET /api/public/availability returns "available rooms for dates".
// This shape is ASSUMED. TO BE CONFIRMED WITH MEMBER 1 and MEMBER 2.
// The booking call needs a roomId (handbook Chapter 19), so each line carries one free room.
// Decision D-01 (specific room or room type) is still open.
export type AvailableRoomType = {
  roomType: RoomType;
  roomId: string; // one free room of this type, used when the customer books
  roomsLeft: number;
  nights: number;
  nightlyRate: number; // calculated by the backend
  total: number; // calculated by the backend. The web app never works out prices itself
};

// The question the customer asks. Dates are "YYYY-MM-DD". The handbook calls the query
// GET /api/public/availability?checkIn=&checkOut=&adults=
export type AvailabilityQuery = {
  checkIn: string;
  checkOut: string;
  adults: number;
};