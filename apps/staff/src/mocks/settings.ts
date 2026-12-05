import type { HotelSettings } from "../types/settings";

// SAMPLE VALUES ONLY. Every value here is TO BE CONFIRMED WITH HOTEL.
export const SAMPLE_SETTINGS: HotelSettings = {
  hotelName: "Sample Hotel",
  timezone: "Africa/Addis_Ababa",
  currency: "ETB",
  checkInTime: "14:00",
  checkOutTime: "12:00",
  freeCancellationHours: null,
  taxRatePercent: null,
};

// The sample "database". Saving changes it.
let store: HotelSettings = SAMPLE_SETTINGS;

export function sampleGetSettings(): HotelSettings {
  return store;
}

export function sampleUpdateSettings(input: HotelSettings): HotelSettings {
  store = { ...input };
  return store;
}