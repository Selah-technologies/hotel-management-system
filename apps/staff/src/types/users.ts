import type { STAFF_ROLES } from "../auth/standInUser";

// Shape ASSUMED from the handbook's User model. TO BE CONFIRMED WITH MEMBER 2
// for the real GET /api/staff/users response. The password hash is never sent to the screen.
// One of the four role names: ADMIN, MANAGER, RECEPTIONIST, HOUSEKEEPING.
export type UserRole = (typeof STAFF_ROLES)[number];

export type StaffUser = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string | null; // a date and time as text, or empty if the person never signed in
};

// Request body for POST /api/staff/users. ASSUMED. How the first password is set is
// TO BE CONFIRMED WITH MEMBER 2.
export type CreateUserInput = {
  fullName: string;
  email: string;
  role: UserRole;
};