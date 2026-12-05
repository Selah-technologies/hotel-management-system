import { USE_SAMPLE_DATA } from "../config";
import { sampleCancel, sampleCreate, sampleGet, sampleList } from "../mocks/reservations";
import type { CreateReservationInput, Reservation } from "../types/reservations";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/reservations ("Search and list", needs reservations.view, handbook Chapter 19).
// Search and filters are done in the screen for now. At integration, check whether the
// backend expects them as query parameters instead.
export async function listReservations(): Promise<Reservation[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleList();
  }
  return api<Reservation[]>("/staff/reservations");
}

// ASSUMED: the handbook's endpoint list has no "get one reservation" for staff.
// TO BE CONFIRMED WITH MEMBER 2.
export async function getReservation(id: string): Promise<Reservation> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleGet(id);
  }
  return api<Reservation>(`/staff/reservations/${encodeURIComponent(id)}`);
}

// POST /api/staff/reservations ("Walk-in or phone booking", needs reservations.create).
// The request body and the response (the new reservation) are ASSUMED.
// TO BE CONFIRMED WITH MEMBER 2.
export async function createReservation(input: CreateReservationInput): Promise<Reservation> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreate(input);
  }
  return api<Reservation>("/staff/reservations", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// POST /api/staff/reservations/{id}/cancel, needs reservations.cancel (handbook Chapter 19).
// The request body { reason } is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function cancelReservation(id: string, reason: string): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleCancel(id, reason);
    return;
  }
  await api<unknown>(`/staff/reservations/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}