// Shapes ASSUMED for online payment. TO BE CONFIRMED WITH MEMBER 2 (see docs/payments-contract.md).
// The web app never decides whether a payment succeeded. Only the backend does, after Telebirr or
// CBE Birr tell it. The page reads reservation.paymentStatus.

export const PAYMENT_METHODS = ["TELEBIRR", "CBE_BIRR"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

// Request body for POST /api/me/reservations/{id}/payments. ASSUMED.
// The amount is never sent: the backend uses the reservation's total.
export type StartPaymentInput = {
  method: PaymentMethod;
  phone: string; // the wallet number, for example 0912345678
};

// Response. If checkoutUrl is set, the guest is sent there to approve (redirect style).
// If it is null, the guest approves on their phone (push style) and the page waits.
export type Payment = {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  checkoutUrl?: string | null;
};
