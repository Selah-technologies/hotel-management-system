function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

// Today in the browser's time zone. The backend decides using the hotel's time zone.
export function todayISO(): string {
  return toISO(new Date());
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return toISO(new Date(y, m - 1, d + days));
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

// For display only ("3 nights"). The price always comes from the API.
export function nightsBetween(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split("-").map(Number);
  const [y2, m2, d2] = checkOut.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

// What the customer typed. Everything is text until it is checked.
export type StayInput = { checkIn: string; checkOut: string; adults: string };
export type StayErrors = Partial<Record<keyof StayInput, string>>;

// Quick feedback only. The API remains the authority on every rule.
export function validateStay(v: StayInput): StayErrors {
  const errors: StayErrors = {};
  if (!v.checkIn) errors.checkIn = "Choose a check-in date.";
  else if (!isValidISODate(v.checkIn)) errors.checkIn = "Enter a valid check-in date.";
  else if (v.checkIn < todayISO()) errors.checkIn = "Check-in cannot be in the past.";

  if (!v.checkOut) errors.checkOut = "Choose a check-out date.";
  else if (!isValidISODate(v.checkOut)) errors.checkOut = "Enter a valid check-out date.";
  else if (v.checkIn && isValidISODate(v.checkIn) && v.checkOut <= v.checkIn) {
    errors.checkOut = "Check-out must be after check-in.";
  }

  const adults = Number(v.adults);
  if (!v.adults) errors.adults = "Enter the number of guests.";
  else if (!Number.isInteger(adults) || adults < 1) errors.adults = "At least 1 guest is required.";
  return errors;
}

// Reads the dates from the address bar, for example /search?checkIn=2026-06-12&checkOut=...
export function readStay(params: URLSearchParams): StayInput {
  return {
    checkIn: params.get("checkIn") ?? "",
    checkOut: params.get("checkOut") ?? "",
    adults: params.get("adults") ?? "2",
  };
}

// Keeping the dates in the address means a refresh, the back button and a shared link all keep them.
export function searchUrl(s: StayInput): string {
  return `/search?${new URLSearchParams({ checkIn: s.checkIn, checkOut: s.checkOut, adults: s.adults }).toString()}`;
}
