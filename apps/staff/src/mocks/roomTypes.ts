import { ApiError } from "../api/client";
import type { CreateRoomTypeInput, RoomType, UpdateRoomTypeInput } from "../types/roomTypes";

// SAMPLE DATA ONLY. The names match the room types used in mocks/rooms.ts.
// Every rate, capacity and bed description is TO BE CONFIRMED WITH HOTEL.
export const SAMPLE_ROOM_TYPES: RoomType[] = [
  {
    id: "type-a",
    name: "Sample type A",
    description: "Sample description",
    baseRate: 100,
    maxAdults: 2,
    maxChildren: 1,
    bedConfiguration: "1 double bed",
    isActive: true,
  },
  {
    id: "type-b",
    name: "Sample type B",
    description: "Sample description",
    baseRate: 150,
    maxAdults: 3,
    maxChildren: 2,
    bedConfiguration: "2 single beds",
    isActive: true,
  },
  {
    id: "type-c",
    name: "Sample type C",
    description: "Sample description",
    baseRate: 220,
    maxAdults: 4,
    maxChildren: 2,
    bedConfiguration: "1 double bed and 1 sofa bed",
    isActive: true,
  },
];

// The sample "database". Adding or changing a room type changes it.
let store: RoomType[] = SAMPLE_ROOM_TYPES;

export function sampleListRoomTypes(): RoomType[] {
  return store;
}

// Imitates the backend rule "the room type name is unique" (handbook, RoomType model).
// The error code name DUPLICATE_NAME is ASSUMED.
export function sampleCreateRoomType(input: CreateRoomTypeInput): RoomType {
  if (store.some((item) => item.name.toLowerCase() === input.name.toLowerCase())) {
    throw new ApiError(409, "DUPLICATE_NAME", "A room type with this name already exists.");
  }
  const created: RoomType = { id: `type-${store.length + 1}`, isActive: true, ...input };
  store = [...store, created];
  return created;
}

export function sampleUpdateRoomType(id: string, input: UpdateRoomTypeInput): RoomType {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Room type not found.");
  const updated: RoomType = { ...found, ...input };
  store = store.map((item) => (item.id === id ? updated : item));
  return updated;
}

export function sampleSetRoomTypeRate(id: string, baseRate: number): RoomType {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Room type not found.");
  if (!(baseRate >= 0)) throw new ApiError(422, "VALIDATION_ERROR", "The rate must be 0 or more.");
  const updated: RoomType = { ...found, baseRate };
  store = store.map((item) => (item.id === id ? updated : item));
  return updated;
}