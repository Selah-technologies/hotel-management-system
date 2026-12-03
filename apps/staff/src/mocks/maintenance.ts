import { ApiError } from "../api/client";
import { daysFromTodayIso } from "../lib/today";
import type {
  MaintenanceRequest,
  MaintenanceStatus,
  ReportMaintenanceInput,
} from "../types/maintenance";
import { sampleListRooms, sampleRoomStatus, sampleSetRoomStatus } from "./rooms";

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

// SAMPLE DATA ONLY. Room 105 is already "out of service" in the sample rooms, so it matches.
export const SAMPLE_MAINTENANCE: MaintenanceRequest[] = [
  {
    id: "maint-1",
    title: "Sample issue: air conditioning not cooling",
    description: "Sample description.",
    severity: "HIGH",
    status: "IN_PROGRESS",
    room: { id: "sample-5", roomNumber: "105" },
    blocksRoom: true,
    blockFrom: daysFromTodayIso(-3),
    blockUntil: null,
    createdAt: daysAgo(3),
  },
  {
    id: "maint-2",
    title: "Sample issue: loose curtain rail",
    severity: "LOW",
    status: "OPEN",
    room: { id: "sample-6", roomNumber: "201" },
    blocksRoom: false,
    createdAt: daysAgo(1),
  },
  {
    id: "maint-3",
    title: "Sample issue: lobby light flickering",
    severity: "MEDIUM",
    status: "OPEN",
    room: null,
    blocksRoom: false,
    createdAt: daysAgo(2),
  },
  {
    id: "maint-4",
    title: "Sample issue: dripping tap",
    severity: "MEDIUM",
    status: "RESOLVED",
    room: { id: "sample-4", roomNumber: "104" },
    blocksRoom: true,
    blockFrom: daysFromTodayIso(-6),
    blockUntil: daysFromTodayIso(-4),
    createdAt: daysAgo(7),
  },
];

// The sample "database". Reporting and updating change it.
let store: MaintenanceRequest[] = SAMPLE_MAINTENANCE;

export function sampleListMaintenance(): MaintenanceRequest[] {
  // Newest first. Timestamps in this format sort correctly as plain text.
  return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// The handbook's availability rule (BR-02): an OPEN or IN_PROGRESS block that starts before the
// requested check-out and ends (no end date = never) after the requested check-in.
export function sampleIsRoomBlocked(roomNumber: string, checkIn: string, checkOut: string): boolean {
  return store.some(
    (item) =>
      item.room?.roomNumber === roomNumber &&
      item.blocksRoom &&
      (item.status === "OPEN" || item.status === "IN_PROGRESS") &&
      item.blockFrom != null &&
      item.blockFrom < checkOut &&
      (item.blockUntil ?? "9999-12-31") > checkIn,
  );
}

// Imitates the backend. The error code names are ASSUMED.
export function sampleReport(input: ReportMaintenanceInput): MaintenanceRequest {
  if (input.title.trim() === "") {
    throw new ApiError(400, "VALIDATION_ERROR", "A title is required.");
  }
  const room = input.roomId
    ? sampleListRooms().find((item) => item.id === input.roomId)
    : undefined;
  if (input.roomId && !room) throw new ApiError(404, "ROOM_NOT_FOUND", "Room not found.");

  if (input.blocksRoom) {
    if (!room) throw new ApiError(400, "VALIDATION_ERROR", "Choose the room to block.");
    if (!input.blockFrom) {
      throw new ApiError(400, "VALIDATION_ERROR", "A block needs a first day.");
    }
    // The database rule: block_until must be after block_from.
    if (input.blockUntil && input.blockUntil <= input.blockFrom) {
      throw new ApiError(400, "VALIDATION_ERROR", "The last day must be after the first day.");
    }
  }

  const created: MaintenanceRequest = {
    id: `maint-${store.length + 1}`,
    title: input.title.trim(),
    description: input.description ?? null,
    severity: input.severity,
    status: "OPEN",
    room: room ? { id: room.id, roomNumber: room.roomNumber } : null,
    blocksRoom: input.blocksRoom,
    blockFrom: input.blockFrom ?? null,
    blockUntil: input.blockUntil ?? null,
    createdAt: new Date().toISOString(),
  };
  store = [...store, created];

  // Handbook: if the room is vacant it becomes OUT_OF_SERVICE now.
  if (input.blocksRoom && room && sampleRoomStatus(room.roomNumber) !== "OCCUPIED") {
    sampleSetRoomStatus(room.roomNumber, "OUT_OF_SERVICE");
  }
  return created;
}

// OPEN -> IN_PROGRESS -> RESOLVED, and either of the first two can be CANCELLED.
const ALLOWED_NEXT: Record<MaintenanceStatus, MaintenanceStatus[]> = {
  OPEN: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["RESOLVED", "CANCELLED"],
  RESOLVED: [],
  CANCELLED: [],
};

export function sampleUpdateStatus(id: string, status: MaintenanceStatus): void {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "MAINTENANCE_NOT_FOUND", "Maintenance request not found.");
  if (!ALLOWED_NEXT[found.status].includes(status)) {
    throw new ApiError(422, "INVALID_STATE", "This request can no longer move to that status.");
  }
  store = store.map((item): MaintenanceRequest => (item.id === id ? { ...item, status } : item));

  // Handbook: when a blocking request is RESOLVED the room becomes DIRTY (so it gets cleaned).
  const roomNumber = found.room?.roomNumber;
  if (
    status === "RESOLVED" &&
    found.blocksRoom &&
    roomNumber &&
    sampleRoomStatus(roomNumber) === "OUT_OF_SERVICE"
  ) {
    sampleSetRoomStatus(roomNumber, "DIRTY");
  }
}