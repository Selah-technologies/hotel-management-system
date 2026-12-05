import { ApiError } from "../api/client";
import { daysFromTodayIso } from "../lib/today";
import type { AddChargeInput, RecordPaymentInput, RefundInput } from "../types/invoiceInput";
import type { Invoice, InvoiceItem, InvoiceStatus, Payment } from "../types/invoices";
import { getCurrentUser } from "../auth/useAuth";
import { sampleAddAudit } from "./audit";
import { sampleListServices } from "./services";
import { sampleGetSettings } from "./settings";

// SAMPLE DATA ONLY. Not real guests, amounts or invoice numbers. Every price is
// TO BE CONFIRMED WITH HOTEL. The guest names and rooms are not linked to the
// reservation samples; how a stay reaches its invoice is decided at integration.
type StoredInvoice = {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus; // only DRAFT and VOID are fixed; the rest follows the balance
  guestName: string;
  roomNumber: string;
  items: InvoiceItem[];
  payments: Payment[];
  issuedAt: string | null;
};

const at = (daysAgo: number, time: string) => `${daysFromTodayIso(-daysAgo)}T${time}Z`;

let store: StoredInvoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV-SAMPLE-0001",
    status: "DRAFT",
    guestName: "Sample guest 2",
    roomNumber: "102",
    issuedAt: null,
    items: [
      { id: "item-1", type: "ROOM_NIGHT", description: "Room 102, 2 night(s)", quantity: 2, unitPrice: 100, amount: 200 },
      { id: "item-2", type: "SERVICE", description: "Laundry (sample)", quantity: 1, unitPrice: 15, amount: 15 },
    ],
    payments: [
      {
        id: "pay-1",
        type: "PAYMENT",
        method: "CASH",
        status: "COMPLETED",
        amount: 50,
        reference: null,
        notes: "Advance",
        paidAt: at(1, "10:30:00"),
        receivedBy: { fullName: "Sample receptionist" },
      },
    ],
  },
  {
    id: "inv-2",
    invoiceNumber: "INV-SAMPLE-0002",
    status: "DRAFT",
    guestName: "Sample guest 7",
    roomNumber: "202",
    issuedAt: null,
    items: [
      { id: "item-3", type: "ROOM_NIGHT", description: "Room 202, 3 night(s)", quantity: 3, unitPrice: 150, amount: 450 },
      { id: "item-4", type: "SERVICE", description: "Breakfast (sample)", quantity: 2, unitPrice: 12, amount: 24 },
    ],
    payments: [],
  },
  {
    id: "inv-3",
    invoiceNumber: "INV-SAMPLE-0003",
    status: "ISSUED",
    guestName: "Sample guest 4",
    roomNumber: "103",
    issuedAt: at(1, "11:15:00"),
    items: [
      { id: "item-5", type: "ROOM_NIGHT", description: "Room 103, 1 night(s)", quantity: 1, unitPrice: 100, amount: 100 },
      { id: "item-6", type: "SERVICE", description: "Airport pickup (sample)", quantity: 1, unitPrice: 40, amount: 40 },
    ],
    payments: [
      {
        id: "pay-2",
        type: "PAYMENT",
        method: "CARD",
        status: "COMPLETED",
        amount: 100,
        reference: "SAMPLE-REF-1",
        notes: null,
        paidAt: at(1, "11:20:00"),
        receivedBy: { fullName: "Sample receptionist" },
      },
    ],
  },
  {
    id: "inv-4",
    invoiceNumber: "INV-SAMPLE-0004",
    status: "ISSUED",
    guestName: "Sample guest 5",
    roomNumber: "101",
    issuedAt: at(2, "09:40:00"),
    items: [
      { id: "item-7", type: "ROOM_NIGHT", description: "Room 101, 2 night(s)", quantity: 2, unitPrice: 100, amount: 200 },
    ],
    payments: [
      {
        id: "pay-3",
        type: "PAYMENT",
        method: "CASH",
        status: "COMPLETED",
        amount: 200,
        reference: null,
        notes: null,
        paidAt: at(2, "09:45:00"),
        receivedBy: { fullName: "Sample receptionist" },
      },
    ],
  },
];

// Money is added up in cents (whole numbers) so 0.1 + 0.2 can never give 0.30000000000000004.
const cents = (amount: number) => Math.round(amount * 100);

// Imitates the backend: it calculates the totals, the tax and the balance. Rounding to the
// cent and the tax rule are TO BE CONFIRMED WITH HOTEL (handbook, Chapter 24).
function build(stored: StoredInvoice): Invoice {
  const subtotal = stored.items.reduce((sum, item) => sum + cents(item.amount), 0);
  const rate = sampleGetSettings().taxRatePercent ?? 0; // empty until the hotel decides
  const taxTotal = Math.round((subtotal * rate) / 100);
  const total = subtotal + taxTotal;
  // Balance = total - completed payments + completed refunds (handbook, Chapter 24).
  const paid = stored.payments
    .filter((payment) => payment.status === "COMPLETED")
    .reduce((sum, payment) => sum + (payment.type === "PAYMENT" ? cents(payment.amount) : -cents(payment.amount)), 0);
  const balance = total - paid;
  // An issued invoice becomes PAID when the balance reaches zero (handbook rule).
  const status: InvoiceStatus =
    stored.status === "DRAFT" || stored.status === "VOID" ? stored.status : balance <= 0 ? "PAID" : "ISSUED";
  return {
    id: stored.id,
    invoiceNumber: stored.invoiceNumber,
    status,
    guestName: stored.guestName,
    roomNumber: stored.roomNumber,
    items: stored.items,
    payments: stored.payments,
    subtotal: subtotal / 100,
    taxTotal: taxTotal / 100,
    total: total / 100,
    balance: balance / 100,
    issuedAt: stored.issuedAt,
  };
}
let nextId = 100;
const newId = (prefix: string) => `${prefix}-${nextId++}`;

function findStored(id: string): StoredInvoice {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Invoice not found.");
  return found;
}

function replaceStored(changed: StoredInvoice) {
  store = store.map((item) => (item.id === changed.id ? changed : item));
}

// Imitates "add a service charge": only while the guest is in the hotel, and the price is a
// snapshot of the service's price now (handbook, Chapter 24). Error codes are ASSUMED.
export function sampleAddCharge(invoiceId: string, input: AddChargeInput): Invoice {
  const found = findStored(invoiceId);
  if (found.status !== "DRAFT") {
    throw new ApiError(409, "INVALID_STATE", "Charges can only be added while the guest is in the hotel.");
  }
  const service = sampleListServices().find((item) => item.id === input.serviceId);
  if (!service || !service.isActive) {
    throw new ApiError(422, "VALIDATION_ERROR", "Choose a service that is switched on.");
  }
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new ApiError(422, "VALIDATION_ERROR", "The quantity must be 1 or more.");
  }
  const item: InvoiceItem = {
    id: newId("item"),
    type: "SERVICE",
    description: service.name,
    quantity: input.quantity,
    unitPrice: service.price,
    amount: (cents(service.price) * input.quantity) / 100,
  };
    const changed: StoredInvoice = { ...found, items: [...found.items, item] };
  replaceStored(changed);
  return build(changed);
}

// Imitates "record a payment": never edited later, always a positive amount, and an issued
// invoice rejects a payment above the balance. The code OVERPAYMENT is ASSUMED.
// Whether a draft may take a larger advance is TO BE CONFIRMED WITH HOTEL.
export function sampleRecordPayment(invoiceId: string, input: RecordPaymentInput): Invoice {
  const found = findStored(invoiceId);
  const current = build(found);
  if (current.status === "PAID" || current.status === "VOID") {
    throw new ApiError(409, "INVALID_STATE", "This invoice can no longer take a payment.");
  }
  if (!(input.amount > 0)) {
    throw new ApiError(422, "VALIDATION_ERROR", "The amount must be more than 0.");
  }
  if (current.status === "ISSUED" && cents(input.amount) > cents(current.balance)) {
    throw new ApiError(
      422,
      "OVERPAYMENT",
      `The payment is more than the balance due (${current.balance.toFixed(2)}).`,
    );
  }
  const payment: Payment = {
    id: newId("pay"),
    type: "PAYMENT",
    method: input.method,
    status: "COMPLETED",
    amount: input.amount,
    reference: input.reference,
    notes: input.notes,
    paidAt: new Date().toISOString(),
    receivedBy: { fullName: getCurrentUser()?.displayName ?? "Staff member" },
  };
    const changed: StoredInvoice = { ...found, payments: [...found.payments, payment] };
  sampleAddAudit({
    action: "payment.record",
    entityType: "Invoice",
    entityId: found.invoiceNumber,
    actor: { fullName: payment.receivedBy.fullName },
    before: null,
    after: { amount: input.amount, method: input.method },
  });
  replaceStored(changed);
  return build(changed);
}

// Imitates "record a refund" (handbook, Chapter 24): a new REFUND row, never more than the
// amount actually paid, always with a reason, and it writes an audit entry.
// The code REFUND_TOO_LARGE is ASSUMED. Who approves a refund is TO BE CONFIRMED WITH HOTEL.
export function sampleRecordRefund(invoiceId: string, input: RefundInput): Invoice {
  const found = findStored(invoiceId);
  if (found.status === "VOID") {
    throw new ApiError(409, "INVALID_STATE", "A void invoice cannot be refunded.");
  }
  if (input.reason.trim() === "") {
    throw new ApiError(422, "VALIDATION_ERROR", "A refund needs a reason.");
  }
  if (!(input.amount > 0)) {
    throw new ApiError(422, "VALIDATION_ERROR", "The amount must be more than 0.");
  }
  const netPaidCents = found.payments
    .filter((item) => item.status === "COMPLETED")
    .reduce((sum, item) => sum + (item.type === "PAYMENT" ? cents(item.amount) : -cents(item.amount)), 0);
  if (cents(input.amount) > netPaidCents) {
    throw new ApiError(
      422,
      "REFUND_TOO_LARGE",
      `A refund cannot be more than the amount paid (${(netPaidCents / 100).toFixed(2)}).`,
    );
  }
  const actorName = getCurrentUser()?.displayName ?? "Staff member";
  const refund: Payment = {
    id: newId("pay"),
    type: "REFUND",
    method: input.method,
    status: "COMPLETED",
    amount: input.amount,
    reference: null,
    notes: input.reason.trim(),
    paidAt: new Date().toISOString(),
    receivedBy: { fullName: actorName },
  };
  const changed: StoredInvoice = { ...found, payments: [...found.payments, refund] };
  sampleAddAudit({
    action: "payment.refund",
    entityType: "Invoice",
    entityId: found.invoiceNumber,
    actor: { fullName: actorName },
    before: null,
    after: { amount: input.amount, reason: input.reason.trim() },
  });
  replaceStored(changed);
  return build(changed);
}

export function sampleListInvoices(): Invoice[] {
  return store.map(build);
}

export function sampleGetInvoice(id: string): Invoice {
  const found = store.find((item) => item.id === id);
  if (!found) throw new ApiError(404, "NOT_FOUND", "Invoice not found.");
  return build(found);
}