import { ApiError } from "../api/client";
import type { CreateGuestInput, Guest } from "../types/guests";

// SAMPLE DATA ONLY. Not real people. The emails use example.com, which is reserved for examples.
export const SAMPLE_GUESTS: Guest[] = [
  { id: "guest-1", fullName: "Sample guest 1", phone: "555-0101", email: "sample1@example.com" },
  { id: "guest-2", fullName: "Sample guest 2", phone: "555-0102", email: "sample2@example.com" },
  { id: "guest-3", fullName: "Sample guest 3", phone: null, email: "sample3@example.com" },
  { id: "guest-4", fullName: "Sample guest 4", phone: "555-0104", email: "sample4@example.com" },
  { id: "guest-5", fullName: "Sample guest 5", phone: "555-0105", email: null },
  { id: "guest-6", fullName: "Sample guest 6", phone: "555-0106", email: "sample6@example.com" },
  { id: "guest-7", fullName: "Sample guest 7", phone: "555-0107", email: "sample7@example.com" },
  { id: "guest-8", fullName: "Sample guest 8", phone: "555-0108", email: "sample8@example.com" },
  { id: "guest-9", fullName: "Sample guest 9", phone: "555-0109", email: "sample9@example.com" },
];

// The sample "database". Adding a guest changes it.
let store: Guest[] = SAMPLE_GUESTS;

export function sampleListGuests(): Guest[] {
  return store;
}

// Imitates the backend rule "duplicate email gives 409" (handbook error table).
// The error code name DUPLICATE_EMAIL is ASSUMED.
export function sampleCreateGuest(input: CreateGuestInput): Guest {
  const email = input.email;
  if (email && store.some((item) => item.email?.toLowerCase() === email.toLowerCase())) {
    throw new ApiError(409, "DUPLICATE_EMAIL", "A guest with this email already exists.");
  }
  const created: Guest = {
    id: `guest-${store.length + 1}`,
    fullName: input.fullName,
    phone: input.phone ?? null,
    email: email ?? null,
  };
  store = [...store, created];
  return created;
}