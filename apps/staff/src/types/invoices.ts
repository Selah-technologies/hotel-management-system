// Shapes ASSUMED from the handbook's Invoice, InvoiceItem and Payment models (Chapter 28).
// The handbook has no endpoint that lists invoices (only GET /staff/stays/{id}/invoice), so
// the list and the "by invoice id" call are guesses. TO BE CONFIRMED WITH MEMBER 2.
// The backend calculates every total. Money is a number here. The backend may send text.

export const INVOICE_STATUSES = ["DRAFT", "ISSUED", "PAID", "VOID"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_ITEM_TYPES = ["ROOM_NIGHT", "SERVICE", "FEE", "TAX", "DISCOUNT"] as const;
export type InvoiceItemType = (typeof INVOICE_ITEM_TYPES)[number];

export const PAYMENT_TYPES = ["PAYMENT", "REFUND"] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

// The list of methods is TO BE CONFIRMED WITH HOTEL (handbook, Chapter 24).
export const PAYMENT_METHODS = ["CASH", "CARD", "BANK_TRANSFER", "OTHER"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["PENDING", "COMPLETED", "FAILED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type InvoiceItem = {
  id: string;
  type: InvoiceItemType;
  description: string;
  quantity: number;
  unitPrice: number; // a copy of the price when the item was added
  amount: number; // quantity times unit price
};

export type Payment = {
  id: string;
  type: PaymentType; // PAYMENT or REFUND. The amount is always positive; the type says the direction
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  reference?: string | null;
  notes?: string | null;
  paidAt: string; // a date and time as text
  receivedBy: { fullName: string };
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  guestName: string;
  roomNumber: string;
  items: InvoiceItem[];
  payments: Payment[];
  subtotal: number;
  taxTotal: number;
  total: number;
  balance: number; // total minus payments plus refunds
  issuedAt?: string | null;
};