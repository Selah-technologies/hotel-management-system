import { USE_SAMPLE_DATA } from "../config";
import {
  sampleAddCharge,
  sampleGetInvoice,
  sampleListInvoices,
  sampleRecordPayment,
  sampleRecordRefund,
} from "../mocks/invoices";
import type { AddChargeInput, RecordPaymentInput, RefundInput } from "../types/invoiceInput";
import type { Invoice } from "../types/invoices";
import { api } from "./client";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms)); // imitates network time

// ASSUMED: the handbook has no list endpoint for invoices (needs invoices.view).
// TO BE CONFIRMED WITH MEMBER 2.
export async function listInvoices(): Promise<Invoice[]> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleListInvoices();
  }
  return api<Invoice[]>("/staff/invoices");
}

// The handbook defines GET /staff/stays/{id}/invoice (needs invoices.view). This path by
// invoice id is ASSUMED. TO BE CONFIRMED WITH MEMBER 2.
export async function getInvoice(id: string): Promise<Invoice> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    return sampleGetInvoice(id);
  }
  return api<Invoice>(`/staff/invoices/${id}`);
}

// POST /api/staff/stays/{id}/services (needs services.order, handbook Chapter 19).
// The handbook path uses the STAY id. Our sample passes the invoice id. The body is ASSUMED.
// The screen loads the invoice again afterwards, so the response is not used.
export async function addCharge(invoiceId: string, input: AddChargeInput): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleAddCharge(invoiceId, input);
    return;
  }
  await api<unknown>(`/staff/stays/${invoiceId}/services`, { method: "POST", body: JSON.stringify(input) });
}

// POST /api/staff/invoices/{id}/payments (needs payments.record). The body is ASSUMED.
export async function recordPayment(invoiceId: string, input: RecordPaymentInput): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleRecordPayment(invoiceId, input);
    return;
  }
  await api<unknown>(`/staff/invoices/${invoiceId}/payments`, { method: "POST", body: JSON.stringify(input) });
}

// POST /api/staff/invoices/{id}/refunds (needs payments.refund). The body is ASSUMED.
export async function recordRefund(invoiceId: string, input: RefundInput): Promise<void> {
  if (USE_SAMPLE_DATA) {
    await pause(300);
    sampleRecordRefund(invoiceId, input);
    return;
  }
  await api<unknown>(`/staff/invoices/${invoiceId}/refunds`, { method: "POST", body: JSON.stringify(input) });
}