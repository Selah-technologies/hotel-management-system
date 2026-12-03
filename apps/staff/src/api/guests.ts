import { USE_SAMPLE_DATA } from "../config";
import { sampleCreateGuest, sampleListGuests } from "../mocks/guests";
import type { CreateGuestInput, Guest } from "../types/guests";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/guests ("Find", needs guests.view, handbook Chapter 19).
// Search is done in the screen for now. At integration, check whether the backend expects
// a query parameter instead. The response shape is ASSUMED.
export async function listGuests(): Promise<Guest[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListGuests();
  }
  return api<Guest[]>("/staff/guests");
}

// POST /api/staff/guests ("Create", needs guests.manage). Body and response are ASSUMED.
export async function createGuest(input: CreateGuestInput): Promise<Guest> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreateGuest(input);
  }
  return api<Guest>("/staff/guests", {
    method: "POST",
    body: JSON.stringify(input),
  });
}