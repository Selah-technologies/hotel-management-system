import { ApiError } from "../api/client";
import type { Room, RoomStatus } from "../types/rooms";
import type { CreateRoomInput, UpdateRoomInput } from "../types/roomInput";
import { sampleListRoomTypes } from "./roomTypes";

// SAMPLE DATA ONLY. These are not the hotel's real rooms, numbers or room types.
export const SAMPLE_ROOMS: Room[] = [
  { id: "sample-1", roomNumber: "101", floor: 1, status: "AVAILABLE", roomType: { name: "Sample type A" } },
  { id: "sample-2", roomNumber: "102", floor: 1, status: "OCCUPIED", roomType: { name: "Sample type A" } },
  { id: "sample-3", roomNumber: "103", floor: 1, status: "DIRTY", roomType: { name: "Sample type A" } },
  { id: "sample-4", roomNumber: "104", floor: 1, status: "CLEANING", roomType: { name: "Sample type B" } },
  { id: "sample-5", roomNumber: "105", floor: 1, status: "OUT_OF_SERVICE", roomType: { name: "Sample type B" } },
  { id: "sample-6", roomNumber: "201", floor: 2, status: "AVAILABLE", roomType: { name: "Sample type B" } },
  { id: "sample-7", roomNumber: "202", floor: 2, status: "OCCUPIED", roomType: { name: "Sample type B" } },
  { id: "sample-8", roomNumber: "203", floor: 2, status: "AVAILABLE", roomType: { name: "Sample type C" } },
  { id: "sample-9", roomNumber: "204", floor: 2, status: "DIRTY", roomType: { name: "Sample type C" } },
  { id: "sample-10", roomNumber: "205", floor: 2, status: "OCCUPIED", roomType: { name: "Sample type C" } },
];

// The sample "database". Check-in, check-out and housekeeping change it, so every screen agrees.
let store: Room[] = SAMPLE_ROOMS;

export function sampleListRooms(): Room[] {
  return store;
}

export function sampleRoomStatus(roomNumber: string): RoomStatus | undefined {
  return store.find((room) => room.roomNumber === roomNumber)?.status;
}

// Imitates the backend rule "the room number is unique" (handbook, Room model).
// The error code name DUPLICATE_ROOM_NUMBER is ASSUMED.
export function sampleCreateRoom(input: CreateRoomInput): Room {
  if (store.some((room) => room.roomNumber.toLowerCase() === input.roomNumber.toLowerCase())) {
    throw new ApiError(409, "DUPLICATE_ROOM_NUMBER", "A room with this number already exists.");
  }
  const type = sampleListRoomTypes().find((item) => item.id === input.roomTypeId);
  if (!type) throw new ApiError(422, "VALIDATION_ERROR", "Choose a room type.");
  const created: Room = {
    id: `sample-${store.length + 1}`,
    roomNumber: input.roomNumber,
    floor: input.floor,
    status: "AVAILABLE", // a new room starts as available (handbook default)
    roomType: { name: type.name },
    notes: input.notes,
  };
  store = [...store, created];
  return created;
}

export function sampleUpdateRoom(id: string, input: UpdateRoomInput): Room {
  const found = store.find((room) => room.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Room not found.");
  const type = sampleListRoomTypes().find((item) => item.id === input.roomTypeId);
  if (!type) throw new ApiError(422, "VALIDATION_ERROR", "Choose a room type.");
  const updated: Room = { ...found, floor: input.floor, roomType: { name: type.name }, notes: input.notes };
  store = store.map((room) => (room.id === id ? updated : room));
  return updated;
}

export function sampleSetRoomStatus(roomNumber: string, status: RoomStatus): void {
  store = store.map((room): Room => (room.roomNumber === roomNumber ? { ...room, status } : room));
}