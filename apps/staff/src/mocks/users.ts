import { ApiError } from "../api/client";
import { daysFromTodayIso } from "../lib/today";
import type { CreateUserInput, StaffUser } from "../types/users";

// SAMPLE DATA ONLY. Not real people. The emails use example.com, which is reserved for examples.
export const SAMPLE_USERS: StaffUser[] = [
  {
    id: "user-1",
    fullName: "Sample admin",
    email: "admin@example.com",
    role: "ADMIN",
    isActive: true,
    lastLoginAt: `${daysFromTodayIso(0)}T08:30:00Z`,
  },
  {
    id: "user-2",
    fullName: "Sample manager",
    email: "manager@example.com",
    role: "MANAGER",
    isActive: true,
    lastLoginAt: `${daysFromTodayIso(-1)}T16:10:00Z`,
  },
  {
    id: "user-3",
    fullName: "Sample receptionist",
    email: "reception@example.com",
    role: "RECEPTIONIST",
    isActive: true,
    lastLoginAt: `${daysFromTodayIso(0)}T07:55:00Z`,
  },
  {
    id: "user-4",
    fullName: "Sample housekeeper",
    email: "housekeeping@example.com",
    role: "HOUSEKEEPING",
    isActive: true,
    lastLoginAt: `${daysFromTodayIso(-2)}T09:00:00Z`,
  },
  {
    id: "user-5",
    fullName: "Sample former receptionist",
    email: "former@example.com",
    role: "RECEPTIONIST",
    isActive: false,
    lastLoginAt: `${daysFromTodayIso(-40)}T12:00:00Z`,
  },
];

// The sample "database". Adding or deactivating an account changes it.
let store: StaffUser[] = SAMPLE_USERS;

export function sampleListUsers(): StaffUser[] {
  return store;
}

// Imitates the backend rule "duplicate email gives 409" (users.email is unique in the handbook).
// The error code name DUPLICATE_EMAIL is ASSUMED.
export function sampleCreateUser(input: CreateUserInput): StaffUser {
  if (store.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
    throw new ApiError(409, "DUPLICATE_EMAIL", "An account with this email already exists.");
  }
  const created: StaffUser = {
    id: `user-${store.length + 1}`,
    fullName: input.fullName,
    email: input.email,
    role: input.role,
    isActive: true,
    lastLoginAt: null,
  };
  store = [...store, created];
  return created;
}

// Deactivate instead of delete: historic reservations still point at users (handbook, Chapter 28).
export function sampleSetUserActive(id: string, isActive: boolean): StaffUser {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Account not found.");
  const updated: StaffUser = { ...found, isActive };
  store = store.map((item) => (item.id === id ? updated : item));
  return updated;
}