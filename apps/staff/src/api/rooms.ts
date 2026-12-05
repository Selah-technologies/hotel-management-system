import { USE_SAMPLE_DATA } from "../config";
import { sampleListRooms } from "../mocks/rooms";
import type { Room } from "../types/rooms";
import { api } from "./client";

export async function listRooms(): Promise<Room[]> {
  if (USE_SAMPLE_DATA) {
    await new Promise((resolve) => setTimeout(resolve, 300)); // imitate a network delay
    return sampleListRooms();
  }
  // GET /api/staff/rooms (handbook Chapter 19), needs rooms.view. Not tested against a real backend yet.
  return api<Room[]>("/staff/rooms");
}