import type { StaffRole } from "../auth/types";
import type { MessageKey } from "./en";

// The text names for each role's name and one-line summary.
export const ROLE_KEYS: Record<StaffRole, MessageKey> = {
  ADMIN: "role.admin",
  MANAGER: "role.manager",
  RECEPTIONIST: "role.receptionist",
  HOUSEKEEPING: "role.housekeeping",
};

export const ROLE_SUMMARY_KEYS: Record<StaffRole, MessageKey> = {
  ADMIN: "roleSummary.admin",
  MANAGER: "roleSummary.manager",
  RECEPTIONIST: "roleSummary.receptionist",
  HOUSEKEEPING: "roleSummary.housekeeping",
};