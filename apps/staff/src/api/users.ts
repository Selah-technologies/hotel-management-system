import { USE_SAMPLE_DATA } from "../config";
import { sampleCreateUser, sampleListUsers, sampleSetUserActive } from "../mocks/users";
import type { CreateUserInput, StaffUser } from "../types/users";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// GET /api/staff/users (needs users.manage, handbook Chapter 19). Response shape ASSUMED.
export async function listUsers(): Promise<StaffUser[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListUsers();
  }
  return api<StaffUser[]>("/staff/users");
}

// POST /api/staff/users (needs users.manage). Body and response are ASSUMED.
export async function createUser(input: CreateUserInput): Promise<StaffUser> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleCreateUser(input);
  }
  return api<StaffUser>("/staff/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// PATCH /api/staff/users/{id} with { isActive }. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function setUserActive(id: string, isActive: boolean): Promise<StaffUser> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleSetUserActive(id, isActive);
  }
  return api<StaffUser>(`/staff/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}