// Shape ASSUMED from the handbook's RoomType model. TO BE CONFIRMED WITH MEMBER 2.
// Amenities and image links are left out on purpose: they belong to the public website.
// The rate is a number here. The backend may send it as text (it stores exact decimals).
export type RoomType = {
  id: string;
  name: string; // unique in the handbook
  description?: string | null;
  baseRate: number; // per night. The currency is set in Settings
  maxAdults: number;
  maxChildren: number;
  bedConfiguration?: string | null;
  isActive: boolean;
};

// Request body for POST /api/staff/room-types. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type CreateRoomTypeInput = {
  name: string;
  baseRate: number;
  maxAdults: number;
  maxChildren: number;
  description: string | null;
  bedConfiguration: string | null;
};

// Request body for PATCH /api/staff/room-types/{id}. ASSUMED. The name and the rate are
// not part of it: the rate has its own endpoint and its own permission.
export type UpdateRoomTypeInput = {
  maxAdults: number;
  maxChildren: number;
  description: string | null;
  bedConfiguration: string | null;
  isActive: boolean;
};