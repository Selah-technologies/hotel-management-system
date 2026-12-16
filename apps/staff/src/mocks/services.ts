import { ApiError } from "../api/client";
import type { CreateServiceInput, HotelService, UpdateServiceInput } from "../types/services";

// SAMPLE DATA ONLY. Which services the hotel sells and their prices are
// TO BE CONFIRMED WITH HOTEL.
export const SAMPLE_SERVICES: HotelService[] = [
  { id: "service-1", name: "Laundry (sample)", description: "Sample description", price: 15, isActive: true },
  { id: "service-2", name: "Breakfast (sample)", description: "Sample description", price: 12, isActive: true },
  { id: "service-3", name: "Airport pickup (sample)", description: null, price: 40, isActive: true },
  { id: "service-4", name: "Late check-out (sample)", description: null, price: 25, isActive: false },
];

// The sample "database". Adding or changing a service changes it.
let store: HotelService[] = SAMPLE_SERVICES;

export function sampleListServices(): HotelService[] {
  return store;
}

// Imitates the backend rule "the service name is unique" (handbook, HotelService model).
// The error code name DUPLICATE_NAME is ASSUMED.
function assertNameFree(name: string, exceptId: string | null) {
  if (store.some((item) => item.id !== exceptId && item.name.toLowerCase() === name.toLowerCase())) {
    throw new ApiError(409, "DUPLICATE_NAME", "A service with this name already exists.");
  }
}

export function sampleCreateService(input: CreateServiceInput): HotelService {
  assertNameFree(input.name, null);
  const created: HotelService = { id: `service-${store.length + 1}`, isActive: true, ...input };
  store = [...store, created];
  return created;
}

export function sampleUpdateService(id: string, input: UpdateServiceInput): HotelService {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Service not found.");
  assertNameFree(input.name, id);
  const updated: HotelService = { ...found, ...input };
  store = store.map((item) => (item.id === id ? updated : item));
  return updated;
}