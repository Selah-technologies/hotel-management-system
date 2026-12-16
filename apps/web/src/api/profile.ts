import { USE_SAMPLE_DATA } from "../config";
import { sample } from "../data/sample";
import type { ChangePasswordInput, CustomerUser, UpdateProfileInput } from "../types/auth";
import { api } from "./client";

export function getProfile(): Promise<CustomerUser> {
  return USE_SAMPLE_DATA ? sample.getMe() : api<CustomerUser>("/me/profile");
}

export function updateProfile(input: UpdateProfileInput): Promise<CustomerUser> {
  if (USE_SAMPLE_DATA) return sample.updateProfile(input);
  return api<CustomerUser>("/me/profile", { method: "PATCH", body: JSON.stringify(input) });
}

// PROPOSAL (see types/auth.ts): the same PATCH /me/profile accepts the two password fields.
export function changePassword(input: ChangePasswordInput): Promise<void> {
  if (USE_SAMPLE_DATA) return sample.changePassword(input);
  return api<void>("/me/profile", { method: "PATCH", body: JSON.stringify(input) });
}
