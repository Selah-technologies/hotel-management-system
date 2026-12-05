import type { PaymentMethod } from "./invoices";

// Request bodies. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
// The handbook has POST /staff/stays/{id}/services and POST /staff/invoices/{id}/payments.
export type AddChargeInput = {
  serviceId: string;
  quantity: number;
  notes: string | null;
};

export type RecordPaymentInput = {
  amount: number; // always positive. The type says the direction
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
};