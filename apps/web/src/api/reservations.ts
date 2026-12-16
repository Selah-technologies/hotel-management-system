import { USE_SAMPLE_DATA } from "../config";
import { sample } from "../data/sample";
import type { CreateReservationInput, Reservation } from "../types/reservations";
import { api } from "./client";

// The page never sends a customer id: the backend uses the logged-in session (handbook, Chapter 29).

export function createReservation(input: CreateReservationInput): Promise<Reservation> {
  if (USE_SAMPLE_DATA) return sample.createReservation(input);
  return api<Reservation>("/me/reservations", { method: "POST", body: JSON.stringify(input) });
}

export function listMyReservations(): Promise<Reservation[]> {
  return USE_SAMPLE_DATA ? sample.listMyReservations() : api<Reservation[]>("/me/reservations");
}

export function getMyReservation(id: string): Promise<Reservation> {
  return USE_SAMPLE_DATA
    ? sample.getMyReservation(id)
    : api<Reservation>(`/me/reservations/${encodeURIComponent(id)}`);
}

export function cancelReservation(id: string): Promise<Reservation> {
  if (USE_SAMPLE_DATA) return sample.cancelReservation(id);
  return api<Reservation>(`/me/reservations/${encodeURIComponent(id)}/cancel`, { method: "POST" });
}
