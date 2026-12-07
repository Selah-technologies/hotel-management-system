import type { PaymentMethod } from "../types/invoices";

// The list of methods is TO BE CONFIRMED WITH HOTEL (handbook, Chapter 24).
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Cash",
  CARD: "Card",
  BANK_TRANSFER: "Bank transfer",
  OTHER: "Other",
};