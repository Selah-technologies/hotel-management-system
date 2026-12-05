import { USE_SAMPLE_DATA } from "../config";
import {
  sampleCreateRoomType,
  sampleListRoomTypes,
  sampleSetRoomTypeRate,
  sampleUpdateRoomType,
} from "../mocks/roomTypes";
import type { CreateRoomTypeInput, RoomType, UpdateRoomTypeInput } from "../types/roomTypes";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/room-types. The handbook lists no GET for room types, so this path is
// ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function listRoomTypes(): Promise<RoomType[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListRoomTypes();
  }
  return api<RoomType[]>("/staff/room-types");
}

// POST /api/staff/room-types (needs rooms.manage). Body and response are ASSUMED.
export async function createRoomType(input: CreateRoomTypeInput): Promise<RoomType> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreateRoomType(input);
  }
  return api<RoomType>("/staff/room-types", { method: "POST", body: JSON.stringify(input) });
}

// PATCH /api/staff/room-types/{id} (needs rooms.manage). Body ASSUMED.
export async function updateRoomType(id: string, input: UpdateRoomTypeInput): Promise<RoomType> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleUpdateRoomType(id, input);
  }
  return api<RoomType>(`/staff/room-types/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

// PATCH /api/staff/room-types/{id}/rate (needs rates.manage, handbook Chapter 19).
// The body field name "baseRate" is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function updateRoomTypeRate(id: string, baseRate: number): Promise<RoomType> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleSetRoomTypeRate(id, baseRate);
  }
  return api<RoomType>(`/staff/room-types/${id}/rate`, {
    method: "PATCH",
    body: JSON.stringify({ baseRate }),
  });
}