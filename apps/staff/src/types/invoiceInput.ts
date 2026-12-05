import type { PaymentMethod } from "./invoices";

// Request bodies. ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
// The handbook has POST /staff/stays/{id}/services, POST /staff/invoices/{id}/payments
// and POST /staff/invoices/{id}/refunds.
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

// A refund needs a reason (handbook, Chapter 24).
export type RefundInput = {
  amount: number; // always positive
  method: PaymentMethod; // how the money goes back
  reason: string;
};