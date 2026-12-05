import { USE_SAMPLE_DATA } from "../config";
import { sampleGetInvoice, sampleListInvoices } from "../mocks/invoices";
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