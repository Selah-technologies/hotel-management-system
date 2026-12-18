// SAMPLE DATA for working before the real API is ready (config.ts: USE_SAMPLE_DATA = true).
// Every name, price and room here is invented. It is NOT the hotel's real information.
// Each function behaves like the real endpoint, including its errors, so the screens can be tested.
//
// Demo login: demo@example.com / password123
// Demo trick: write "simulate-conflict" in the special requests box to see the "room just taken" message.
// The sample bookings are kept in this browser tab (sessionStorage) so a refresh does not lose them.

import { ApiError } from "../api/client";
import { isLikelyPhone } from "../lib/payments";
import { ROOM_PHOTOS } from "../config";
import { addDays, nightsBetween, todayISO } from "../lib/dates";
import type { AvailabilityQuery, AvailableRoomType } from "../types/availability";
import type { ChangePasswordInput, CustomerUser, RegisterInput, UpdateProfileInput } from "../types/auth";
import type { Payment, StartPaymentInput } from "../types/payments";
import type { CreateReservationInput, Reservation } from "../types/reservations";
import type { RoomType } from "../types/roomTypes";

const pause = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

function load<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked. The sample data then lasts until the page is refreshed.
  }
}

const roomTypes: RoomType[] = [
  {
    id: "rt-standard",
    name: "Standard",
    description: "A quiet, comfortable room for one or two guests. (Sample text.)",
    baseRate: 2500,
    maxAdults: 2,
    maxChildren: 1,
    bedConfiguration: "Twin beds",
    amenities: ["Wi-Fi", "Private bathroom", "Desk"],
    imageUrls: ROOM_PHOTOS["rt-standard"] ? [ROOM_PHOTOS["rt-standard"]] : [],
  },
  {
    id: "rt-deluxe",
    name: "Deluxe",
    description: "More space and a seating area. (Sample text.)",
    baseRate: 4200,
    maxAdults: 3,
    maxChildren: 1,
    bedConfiguration: "King bed",
    amenities: ["Wi-Fi", "Private bathroom", "Seating area", "Breakfast option"],
    imageUrls: ROOM_PHOTOS["rt-deluxe"] ? [ROOM_PHOTOS["rt-deluxe"]] : [],
  },
  {
    id: "rt-suite",
    name: "Suite",
    description: "Two connected areas for families or small groups. (Sample text.)",
    baseRate: 7000,
    maxAdults: 4,
    maxChildren: 2,
    bedConfiguration: "King bed + sofa bed",
    amenities: ["Wi-Fi", "Private bathroom", "Two sleeping areas", "TV"],
    imageUrls: ROOM_PHOTOS["rt-suite"] ? [ROOM_PHOTOS["rt-suite"]] : [],
  },
];

const rooms = [
  { id: "room-101", number: "101", typeId: "rt-standard" },
  { id: "room-102", number: "102", typeId: "rt-standard" },
  { id: "room-103", number: "103", typeId: "rt-standard" },
  { id: "room-201", number: "201", typeId: "rt-deluxe" },
  { id: "room-202", number: "202", typeId: "rt-deluxe" },
  { id: "room-203", number: "203", typeId: "rt-deluxe" },
  { id: "room-301", number: "301", typeId: "rt-suite" },
  { id: "room-302", number: "302", typeId: "rt-suite" },
];

type StoredReservation = Reservation & {
  userId: string;
  roomId: string;
  payStartedAt?: number; // sample only: when the pretend payment started
  payOutcome?: "PAID" | "FAILED"; // sample only: how the pretend payment will end
};
type StoredUser = CustomerUser & { password: string };

const reservations: StoredReservation[] = load<StoredReservation[]>("sample-reservations", [
  {
    id: "res-seed-1",
    code: "DEMO-0001",
    userId: "u-demo",
    roomId: "room-101",
    status: "CHECKED_OUT",
    adults: 2,
    children: 0,
    totalAmount: 5000,
    paymentStatus: "PAID",
    createdAt: addDays(todayISO(), -30),
    rooms: [
      {
        room: { roomNumber: "101", roomType: { name: "Standard" } },
        checkInDate: addDays(todayISO(), -20),
        checkOutDate: addDays(todayISO(), -18),
      },
    ],
  },
]);

const users: StoredUser[] = load<StoredUser[]>("sample-users", [
  { id: "u-demo", fullName: "Demo Guest", email: "demo@example.com", phone: "", password: "password123" },
]);

let currentUserId: string | null = load<string | null>("sample-user-id", null);
function setCurrent(id: string | null) {
  currentUserId = id;
  save("sample-user-id", id);
}

function requireUser(): StoredUser {
  const user = users.find((u) => u.id === currentUserId);
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Please log in to continue.");
  return user;
}

const publicUser = (u: StoredUser): CustomerUser => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  phone: u.phone || null,
});

const overlaps = (aIn: string, aOut: string, bIn: string, bOut: string) => aIn < bOut && bIn < aOut;

function isFree(roomId: string, checkIn: string, checkOut: string) {
  return !reservations.some(
    (r) =>
      r.roomId === roomId &&
      r.status === "CONFIRMED" &&
      overlaps(checkIn, checkOut, r.rooms[0].checkInDate, r.rooms[0].checkOutDate),
  );
}

// Sample only: a pretend payment settles 3 seconds after it started, like a real wallet approval would.
function settle(r: StoredReservation) {
  if (r.paymentStatus === "PENDING" && r.payStartedAt && Date.now() - r.payStartedAt > 3000) {
    r.paymentStatus = r.payOutcome ?? "PAID";
    save("sample-reservations", reservations);
  }
}

const withoutPrivate = (r: StoredReservation): Reservation => {
  settle(r);
  const { userId: _u, roomId: _r, payStartedAt: _s, payOutcome: _o, ...rest } = r;
  return rest;
};

export const sample = {
  // ----- rooms (public) -----
  async listRoomTypes(): Promise<RoomType[]> {
    await pause();
    return roomTypes;
  },
  async getRoomType(id: string): Promise<RoomType> {
    await pause();
    const found = roomTypes.find((t) => t.id === id);
    if (!found) throw new ApiError(404, "NOT_FOUND", "Room type not found");
    return found;
  },
  async searchAvailability(q: AvailabilityQuery): Promise<AvailableRoomType[]> {
    await pause();
    const nights = nightsBetween(q.checkIn, q.checkOut);
    const lines: AvailableRoomType[] = [];
    for (const type of roomTypes) {
      if (type.maxAdults < q.adults) continue;
      const free = rooms.filter((r) => r.typeId === type.id && isFree(r.id, q.checkIn, q.checkOut));
      if (free.length === 0) continue;
      lines.push({
        roomType: type,
        roomId: free[0].id,
        roomsLeft: free.length,
        nights,
        nightlyRate: type.baseRate,
        total: type.baseRate * nights,
      });
    }
    return lines;
  },

  // ----- account -----
  async getMe(): Promise<CustomerUser> {
    await pause(150);
    return publicUser(requireUser());
  },
  async login(email: string, password: string): Promise<void> {
    await pause();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) throw new ApiError(401, "INVALID_CREDENTIALS", "Incorrect email or password.");
    setCurrent(user.id);
  },
  async register(input: RegisterInput): Promise<void> {
    await pause();
    if (input.password.length < 10) {
      throw new ApiError(400, "VALIDATION_ERROR", "Please check the highlighted fields.", {
        password: "Use at least 10 characters.",
      });
    }
    if (users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
      throw new ApiError(409, "EMAIL_TAKEN", "An account with this email already exists.");
    }
    const id = `u-${users.length + 1}`;
    users.push({ id, fullName: input.fullName, email: input.email, phone: input.phone ?? "", password: input.password });
    save("sample-users", users);
    setCurrent(id);
  },
  async logout(): Promise<void> {
    await pause(100);
    setCurrent(null);
  },
  async updateProfile(patch: UpdateProfileInput): Promise<CustomerUser> {
    await pause();
    const user = requireUser();
    user.fullName = patch.fullName;
    user.phone = patch.phone ?? "";
    save("sample-users", users);
    return publicUser(user);
  },
  async changePassword(input: ChangePasswordInput): Promise<void> {
    await pause();
    const user = requireUser();
    if (user.password !== input.currentPassword) {
      throw new ApiError(422, "WRONG_PASSWORD", "Your current password is not correct.");
    }
    if (input.newPassword.length < 10) {
      throw new ApiError(400, "VALIDATION_ERROR", "Please check the highlighted fields.", {
        newPassword: "Use at least 10 characters.",
      });
    }
    user.password = input.newPassword;
    save("sample-users", users);
  },

  // ----- reservations (customer) -----
  async createReservation(input: CreateReservationInput): Promise<Reservation> {
    await pause(600);
    const user = requireUser();
    const room = rooms.find((r) => r.id === input.roomId);
    if (!room) throw new ApiError(404, "NOT_FOUND", "Room not found");
    const type = roomTypes.find((t) => t.id === room.typeId)!;
    if (input.adults > type.maxAdults) {
      throw new ApiError(400, "VALIDATION_ERROR", "Please check the highlighted fields.", {
        adults: `This room holds up to ${type.maxAdults} adults.`,
      });
    }
    if (input.specialRequests?.includes("simulate-conflict") || !isFree(room.id, input.checkInDate, input.checkOutDate)) {
      throw new ApiError(409, "ROOM_NOT_AVAILABLE", "Room is not available for these dates");
    }
    const created: StoredReservation = {
      id: `res-${reservations.length + 1}`,
      code: `DEMO-${String(reservations.length + 1).padStart(4, "0")}`,
      userId: user.id,
      roomId: room.id,
      status: "CONFIRMED",
      adults: input.adults,
      children: input.children,
      specialRequests: input.specialRequests ?? null,
      totalAmount: type.baseRate * nightsBetween(input.checkInDate, input.checkOutDate),
      paymentStatus: "UNPAID",
      createdAt: new Date().toISOString(),
      rooms: [
        {
          room: { roomNumber: room.number, roomType: { name: type.name } },
          checkInDate: input.checkInDate,
          checkOutDate: input.checkOutDate,
        },
      ],
    };
    reservations.push(created);
    save("sample-reservations", reservations);
    return withoutPrivate(created);
  },
  async listMyReservations(): Promise<Reservation[]> {
    await pause();
    const user = requireUser();
    return reservations.filter((r) => r.userId === user.id).map(withoutPrivate);
  },
  async getMyReservation(id: string): Promise<Reservation> {
    await pause();
    const user = requireUser();
    const found = reservations.find((r) => r.id === id && r.userId === user.id);
    // Someone else's booking looks exactly like a missing one (handbook, Appendix D step 15).
    if (!found) throw new ApiError(404, "NOT_FOUND", "Reservation not found");
    return withoutPrivate(found);
  },
  async cancelReservation(id: string): Promise<Reservation> {
    await pause(500);
    const user = requireUser();
    const found = reservations.find((r) => r.id === id && r.userId === user.id);
    if (!found) throw new ApiError(404, "NOT_FOUND", "Reservation not found");
    if (found.status !== "CONFIRMED") {
      throw new ApiError(422, "INVALID_STATE", "This reservation cannot be cancelled.");
    }
    // A sample rule so the error path can be tried. The real policy is TO BE CONFIRMED WITH HOTEL.
    if (found.rooms[0].checkInDate <= todayISO()) {
      throw new ApiError(422, "CANCELLATION_NOT_ALLOWED", "Sample rule: cancellation is closed once the stay has started.");
    }
    found.status = "CANCELLED";
    save("sample-reservations", reservations);
    return withoutPrivate(found);
  },

  // ----- payment -----
  // Demo trick: a phone number ending in 0000 makes the pretend payment fail.
  async startPayment(reservationId: string, input: StartPaymentInput): Promise<Payment> {
    await pause(500);
    const user = requireUser();
    const found = reservations.find((r) => r.id === reservationId && r.userId === user.id);
    if (!found) throw new ApiError(404, "NOT_FOUND", "Reservation not found");
    if (found.status !== "CONFIRMED") throw new ApiError(422, "INVALID_STATE", "This reservation cannot be paid.");
    settle(found);
    if (found.paymentStatus === "PAID" || found.paymentStatus === "PENDING") {
      throw new ApiError(409, "ALREADY_PAID", "This reservation already has a payment.");
    }
    if (!isLikelyPhone(input.phone)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Please check the highlighted fields.", {
        phone: "Enter the phone number registered with your wallet.",
      });
    }
    found.paymentStatus = "PENDING";
    found.payStartedAt = Date.now();
    found.payOutcome = input.phone.replace(/\D/g, "").endsWith("0000") ? "FAILED" : "PAID";
    save("sample-reservations", reservations);
    return { id: `pay-${found.id}`, method: input.method, status: "PENDING", checkoutUrl: null };
  },
};
