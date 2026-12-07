// Shape ASSUMED from the handbook's HotelService model. TO BE CONFIRMED WITH MEMBER 2.
// The price is a number here. The backend may send it as text.
export type HotelService = {
  id: string;
  name: string; // unique in the handbook
  description?: string | null;
  price: number;
  isActive: boolean;
};

// Request body for POST /api/staff/services. ASSUMED.
export type CreateServiceInput = {
  name: string;
  price: number;
  description: string | null;
};

// Request body for PATCH /api/staff/services/{id}. ASSUMED.
export type UpdateServiceInput = {
  name: string;
  price: number;
  description: string | null;
  isActive: boolean;
};