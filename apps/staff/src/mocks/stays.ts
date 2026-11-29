import { ApiError } from "../api/client";
import { sampleCreateCheckoutTask } from "./housekeeping";
import { sampleGet, sampleSetStatus } from "./reservations";
import { sampleRoomStatus, sampleSetRoomStatus } from "./rooms";

// Imitates the backend rules BR-05 and BR-06 (handbook Chapter 10): only a CONFIRMED
// reservation can be checked in, and only into rooms that are clean and vacant.
// All rooms are checked BEFORE anything changes, so a failure leaves everything as it was.
export function sampleCheckIn(id: string): void {
  const reservation = sampleGet(id);
  if (reservation.status !== "CONFIRMED") {
    throw new ApiError(422, "INVALID_RESERVATION_STATE", "Only a confirmed reservation can be checked in.");
  }
  for (const entry of reservation.rooms) {
    const status = sampleRoomStatus(entry.room.roomNumber);
    if (status !== "AVAILABLE") {
      const word = (status ?? "unknown").toLowerCase().replace("_", " ");
      throw new ApiError(422, "ROOM_NOT_READY", `Room ${entry.room.roomNumber} is not ready (${word}).`);
    }
  }
  sampleSetStatus(id, "CHECKED_IN");
  for (const entry of reservation.rooms) {
    sampleSetRoomStatus(entry.room.roomNumber, "OCCUPIED");
  }
}

// Imitates BR-08: check-out closes the stay, sets each room DIRTY and creates a cleaning task.
// The payment and invoice step is TO BE CONFIRMED WITH HOTEL and is not handled here.
export function sampleCheckOut(id: string): void {
  const reservation = sampleGet(id);
  if (reservation.status !== "CHECKED_IN") {
    throw new ApiError(422, "INVALID_RESERVATION_STATE", "Only a checked-in reservation can be checked out.");
  }
  sampleSetStatus(id, "CHECKED_OUT");
  for (const entry of reservation.rooms) {
    sampleSetRoomStatus(entry.room.roomNumber, "DIRTY");
    sampleCreateCheckoutTask(entry.room.roomNumber);
  }
}