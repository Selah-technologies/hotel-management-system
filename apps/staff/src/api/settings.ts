import { USE_SAMPLE_DATA } from "../config";
import { sampleGetSettings, sampleUpdateSettings } from "../mocks/settings";
import type { HotelSettings } from "../types/settings";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/settings (needs settings.manage, handbook Chapter 19). Response shape ASSUMED.
export async function getSettings(): Promise<HotelSettings> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleGetSettings();
  }
  return api<HotelSettings>("/staff/settings");
}

// PATCH /api/staff/settings. Body and response are ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function updateSettings(input: HotelSettings): Promise<HotelSettings> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleUpdateSettings(input);
  }
  return api<HotelSettings>("/staff/settings", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}