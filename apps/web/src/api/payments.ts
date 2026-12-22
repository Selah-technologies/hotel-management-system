import { USE_SAMPLE_DATA } from "../config";
import { sample } from "../data/sample";
import type { Payment, StartPaymentInput } from "../types/payments";
import { api } from "./client";

// Starts a payment for one of the logged-in customer's own reservations.
// The result of the payment is read later from the reservation (paymentStatus), never from this answer.
export function startPayment(reservationId: string, input: StartPaymentInput): Promise<Payment> {
  if (USE_SAMPLE_DATA) return sample.startPayment(reservationId, input);
  return api<Payment>(`/me/reservations/${encodeURIComponent(reservationId)}/payments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
