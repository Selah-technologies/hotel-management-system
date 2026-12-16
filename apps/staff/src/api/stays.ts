import { USE_SAMPLE_DATA } from "../config";
import { sampleList } from "../mocks/reservations";
import { sampleCheckIn, sampleCheckOut } from "../mocks/stays";
import type { Reservation } from "../types/reservations";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// Reservations arriving on a date and not yet checked in.
// GET /api/staff/arrivals?date= (needs reservations.view, handbook Chapter 19).
// The response shape is ASSUMED to be reservations. TO BE CONFIRMED WITH MEMBER 2.
export async function listArrivals(date: string): Promise<Reservation[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleList().filter(
      (item) => item.status === "CONFIRMED" && item.rooms.some((entry) => entry.checkInDate === date),
    );
  }
  return api<Reservation[]>(`/staff/arrivals?date=${encodeURIComponent(date)}`);
}

// Guests currently in the hotel.
// GET /api/staff/stays?status=ACTIVE (needs reservations.view). The handbook returns stays;
// we ASSUME reservations here. TO BE CONFIRMED WITH MEMBER 2.
export async function listInHouse(): Promise<Reservation[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleList().filter((item) => item.status === "CHECKED_IN");
  }
  return api<Reservation[]>("/staff/stays?status=ACTIVE");
}

// POST /api/staff/stays/check-in (needs stays.check_in). The real API checks in one reservation
// room at a time; the body { reservationId } is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function checkIn(reservationId: string): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleCheckIn(reservationId);
    return;
  }
  await api<unknown>("/staff/stays/check-in", {
    method: "POST",
    body: JSON.stringify({ reservationId }),
  });
}

// POST /api/staff/stays/{id}/check-out (needs stays.check_out). In the handbook {id} is a STAY id;
// we pass the reservation id for now. TO BE CONFIRMED WITH MEMBER 2.
export async function checkOut(reservationId: string): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleCheckOut(reservationId);
    return;
  }
  await api<unknown>(`/staff/stays/${encodeURIComponent(reservationId)}/check-out`, {
    method: "POST",
  });
}