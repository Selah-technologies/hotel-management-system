import { USE_SAMPLE_DATA } from "../config";
import { sample } from "../data/sample";
import type { CustomerUser, LoginInput, RegisterInput } from "../types/auth";
import { api, ApiError } from "./client";

// Returns the signed-in customer, or null when nobody is signed in.
export async function getMe(): Promise<CustomerUser | null> {
  try {
    return USE_SAMPLE_DATA ? await sample.getMe() : await api<CustomerUser>("/auth/me");
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

export function customerLogin(input: LoginInput): Promise<void> {
  if (USE_SAMPLE_DATA) return sample.login(input.email, input.password);
  return api<void>("/auth/customer/login", { method: "POST", body: JSON.stringify(input) });
}

export function customerRegister(input: RegisterInput): Promise<void> {
  if (USE_SAMPLE_DATA) return sample.register(input);
  return api<void>("/auth/customer/register", { method: "POST", body: JSON.stringify(input) });
}

export function logout(): Promise<void> {
  return USE_SAMPLE_DATA ? sample.logout() : api<void>("/auth/logout", { method: "POST" });
}
