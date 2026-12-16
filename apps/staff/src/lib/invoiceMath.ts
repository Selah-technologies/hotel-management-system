import type { Payment } from "../types/invoices";

// What has been paid and not given back: completed payments minus completed refunds.
// Only used to show a friendly limit on the refund form. The backend decides the real limit.
export function netPaid(payments: Payment[]): number {
  const cents = payments
    .filter((payment) => payment.status === "COMPLETED")
    .reduce((sum, payment) => {
      const amount = Math.round(payment.amount * 100);
      return sum + (payment.type === "PAYMENT" ? amount : -amount);
    }, 0);
  return cents / 100;
}