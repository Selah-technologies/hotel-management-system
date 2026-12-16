import { USE_SAMPLE_DATA } from "../config";
import { sampleCreateService, sampleListServices, sampleUpdateService } from "../mocks/services";
import type { CreateServiceInput, HotelService, UpdateServiceInput } from "../types/services";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/services (needs services.catalog, handbook Chapter 19). Response ASSUMED.
export async function listServices(): Promise<HotelService[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListServices();
  }
  return api<HotelService[]>("/staff/services");
}

// POST /api/staff/services (needs services.catalog). Body and response are ASSUMED.
export async function createService(input: CreateServiceInput): Promise<HotelService> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreateService(input);
  }
  return api<HotelService>("/staff/services", { method: "POST", body: JSON.stringify(input) });
}

// PATCH /api/staff/services/{id} (needs services.catalog). Body ASSUMED.
export async function updateService(id: string, input: UpdateServiceInput): Promise<HotelService> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleUpdateService(id, input);
  }
  return api<HotelService>(`/staff/services/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}