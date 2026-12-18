import type { PaymentMethod } from "../types/payments";

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  TELEBIRR: "Telebirr",
  CBE_BIRR: "CBE Birr",
};

// Quick feedback only. Ethiopian mobile numbers: 09xxxxxxxx, 07xxxxxxxx or +2519xxxxxxxx. The backend decides.
export function isLikelyPhone(value: string): boolean {
  return /^(\+251|0)?[79]\d{8}$/.test(value.replace(/[\s-]/g, ""));
}

export function paymentLabel(status: string | null | undefined): string {
  switch (status) {
    case "PAID":
      return "Paid";
    case "PENDING":
      return "Waiting for payment confirmation";
    case "FAILED":
      return "Payment failed";
    case "REFUNDED":
      return "Refunded";
    default:
      return "Not paid yet";
  }
}
