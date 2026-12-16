// Shapes ASSUMED from the handbook's User model and the auth endpoints (Chapter 19, Chapter 20).
// TO BE CONFIRMED WITH MEMBER 2 for the real GET /api/auth/me response.
// The password hash is never sent to the screen.

export type CustomerUser = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
};

// Request body for POST /api/auth/customer/register. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type RegisterInput = {
  fullName: string;
  email: string;
  phone?: string | undefined;
  password: string;
};

// Request body for POST /api/auth/customer/login. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type LoginInput = {
  email: string;
  password: string;
};

// Request body for PATCH /api/me/profile. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type UpdateProfileInput = {
  fullName: string;
  phone?: string | undefined;
};

// The handbook's Profile page lists a password change, but Chapter 19 has no endpoint for it.
// PROPOSAL for Member 2: accept these two fields on PATCH /api/me/profile.
export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};