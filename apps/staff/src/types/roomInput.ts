// Request bodies for POST and PATCH /api/staff/rooms (needs rooms.manage, handbook Chapter 19).
// The field names are ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type CreateRoomInput = {
  roomNumber: string; // unique in the handbook
  floor: number | null;
  roomTypeId: string;
  notes: string | null;
};

// The room number is not part of it, and neither is the status (check-in, housekeeping and
// maintenance change that).
export type UpdateRoomInput = {
  floor: number | null;
  roomTypeId: string;
  notes: string | null;
};