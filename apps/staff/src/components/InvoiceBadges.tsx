import type { InvoiceStatus } from "../types/invoices";

// Same colour pairs as the rest of the app: yellow = in progress, orange = waiting,
// green = done, grey = closed. These meanings are my choice, TO BE CONFIRMED WITH THE TEAM
// (Member 4, UX). The text is always shown too.
const STYLES: Record<InvoiceStatus, { label: string; classes: string }> = {
  DRAFT: { label: "Draft", classes: "bg-yellow-100 text-yellow-900" },
  ISSUED: { label: "Issued", classes: "bg-orange-100 text-orange-900" },
  PAID: { label: "Paid", classes: "bg-green-100 text-green-900" },
  VOID: { label: "Void", classes: "bg-slate-100 text-slate-900" },
};

export function invoiceStatusLabel(status: InvoiceStatus): string {
  return STYLES[status].label;
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const style = STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}