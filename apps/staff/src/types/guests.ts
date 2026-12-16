// Shape ASSUMED from the handbook's Guest model (Chapter 28). Only the fields this screen needs.
// ID document fields (documentType, documentNumber) are left out on purpose: they are sensitive
// and what the hotel must collect is TO BE CONFIRMED WITH HOTEL. TO BE CONFIRMED WITH MEMBER 2
// for the real GET /api/staff/guests response.

export type Guest = {
  id: string;
  fullName: string;
  phone?: string | null;
  email?: string | null;
};

// Request body for POST /api/staff/guests. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export type CreateGuestInput = {
  fullName: string;
  phone?: string | undefined;
  email?: string | undefined;
};