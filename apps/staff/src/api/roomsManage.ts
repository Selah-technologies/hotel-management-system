import { USE_SAMPLE_DATA } from "../config";
import { sampleCreateRoom, sampleUpdateRoom } from "../mocks/rooms";
import type { Room } from "../types/rooms";
import type { CreateRoomInput, UpdateRoomInput } from "../types/roomInput";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// POST /api/staff/rooms (needs rooms.manage). Body and response are ASSUMED.
export async function createRoom(input: CreateRoomInput): Promise<Room> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreateRoom(input);
  }
  return api<Room>("/staff/rooms", { method: "POST", body: JSON.stringify(input) });
}

// PATCH /api/staff/rooms/{id} (needs rooms.manage). Body ASSUMED.
export async function updateRoom(id: string, input: UpdateRoomInput): Promise<Room> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleUpdateRoom(id, input);
  }
  return api<Room>(`/staff/rooms/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}