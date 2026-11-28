import { USE_SAMPLE_DATA } from "../config";
import { SAMPLE_RESERVATIONS } from "../mocks/reservations";
import type { Reservation } from "../types/reservations";
import { api } from "./client";

// GET /api/staff/reservations ("Search and list", needs reservations.view, handbook Chapter 19).
// Search and filters are done in the screen for now. At integration, check whether the
// backend expects them as query parameters instead.
export async function listReservations(): Promise<Reservation[]> {
  if (USE_SAMPLE_DATA) {
    await new Promise((resolve) => setTimeout(resolve, 300)); // imitates network time
    return SAMPLE_RESERVATIONS;
  }
  return api<Reservation[]>("/staff/reservations");
}