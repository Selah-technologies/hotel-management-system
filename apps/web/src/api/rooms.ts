import { USE_SAMPLE_DATA } from "../config";
import { sample } from "../data/sample";
import type { AvailabilityQuery, AvailableRoomType } from "../types/availability";
import type { RoomType } from "../types/roomTypes";
import { api } from "./client";

// Public endpoints (no login needed). Paths: handbook Chapter 19.

export function listRoomTypes(): Promise<RoomType[]> {
  return USE_SAMPLE_DATA ? sample.listRoomTypes() : api<RoomType[]>("/public/room-types");
}

export function getRoomType(id: string): Promise<RoomType> {
  return USE_SAMPLE_DATA ? sample.getRoomType(id) : api<RoomType>(`/public/room-types/${encodeURIComponent(id)}`);
}

export function searchAvailability(q: AvailabilityQuery): Promise<AvailableRoomType[]> {
  if (USE_SAMPLE_DATA) return sample.searchAvailability(q);
  const query = new URLSearchParams({ checkIn: q.checkIn, checkOut: q.checkOut, adults: String(q.adults) });
  return api<AvailableRoomType[]>(`/public/availability?${query.toString()}`);
}
