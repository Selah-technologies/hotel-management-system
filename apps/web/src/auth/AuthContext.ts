import { createContext } from "react";
import type { CustomerUser, LoginInput, RegisterInput } from "../types/auth";

export type AuthState = {
  user: CustomerUser | null;
  loading: boolean; // true while we ask the API "who is logged in?"
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

export const AuthContext = createContext<AuthState | null>(null);
