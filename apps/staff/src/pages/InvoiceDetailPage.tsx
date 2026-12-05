import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { getInvoice } from "../api/invoices";
import Button from "../components/Button";
import { InvoiceStatusBadge } from "../components/InvoiceBadges";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatDateTime } from "../lib/formatDateTime";
import { formatMoney } from "../lib/formatMoney";
import type { PaymentMethod } from "../types/invoices";

const METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Cash",
  CARD: "Card",
  BANK_TRANSFER: "Bank transfer",
  OTHER: "Other",
};

export default function InvoiceDetailPage() {
  const { id = "" } = useParams();
  // useCallback keeps the same function between renders, so useLoad does not load forever.
  const load = useCallback(() => getInvoice(id), [id]);
  const { data: invoice, loading, error, reload } = useLoad(load);

  const backLink = (
    <Link
      to="/invoices"
      className="mb-4 inline-block text-sm text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      Back to Invoices
    </Link>
  );

  if (loading) {
    return (
      <div>
        {backLink}
        <p role="status" className="text-sm text-ink-soft">
          Loading invoice…
        </p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div>
        {backLink}
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error ?? "Invoice not found."}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const isDraft = invoice.status === "DRAFT";
  const owing = invoice.status === "ISSUED" && invoice.balance > 0;

  return (
    <div>
      {backLink}
      <PageHeader
        title={`Invoice ${invoice.invoiceNumber}`}
        description={`${invoice.guestName}, room ${invoice.roomNumber}`}
      />
      <SampleDataNotice />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <InvoiceStatusBadge status={invoice.status} />
        <RoomChip>{invoice.roomNumber}</RoomChip>
        {invoice.issuedAt ? (
          <span className="text-sm text-ink-soft">Issued {formatDateTime(invoice.issuedAt)}</span>
        ) : null}
      </div>

      {isDraft && (
        <p className="mb-4 max-w-prose rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-ink">
          This invoice is still open while the guest is in the hotel. The totals become final at check-out.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="Items">
            <div className={TABLE_WRAP}>
              <table className={TABLE}>
                <thead className={THEAD}>
                  <tr>
                    <th scope="col" className={TH}>Description</th>
                    <th scope="col" className={`${TH} text-right`}>Qty</th>
                    <th scope="col" className={`${TH} text-right`}>Unit price</th>
                    <th scope="col" className={`${TH} text-right`}>Amount</th>
                  </tr>
                </thead>
                <tbody className={TBODY}>
                  {invoice.items.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-ink-soft">
                        No items yet.
                      </td>
                    </tr>
                  ) : (
                    invoice.items.map((item) => (
                      <tr key={item.id}>
                        <td className={TD}>{item.description}</td>
                        <td className={`${TD} text-right tabular-nums`}>{item.quantity}</td>
                        <td className={`${TD} text-right tabular-nums`}>{formatMoney(item.unitPrice)}</td>
                        <td className={`${TD} text-right tabular-nums`}>{formatMoney(item.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <Panel title="Totals">
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="text-right tabular-nums text-ink">{formatMoney(invoice.subtotal)}</dd>
            {invoice.taxTotal > 0 && (
              <>
                <dt className="text-ink-soft">Tax</dt>
                <dd className="text-right tabular-nums text-ink">{formatMoney(invoice.taxTotal)}</dd>
              </>
            )}
            <dt className="font-semibold text-ink">{isDraft ? "Total so far" : "Total"}</dt>
            <dd className="text-right font-semibold tabular-nums text-ink">{formatMoney(invoice.total)}</dd>
            <dt className="border-t border-line pt-2 font-semibold text-ink">Balance due</dt>
            <dd
              className={`border-t border-line pt-2 text-right text-lg font-semibold tabular-nums ${
                owing ? "text-danger" : "text-ink"
              }`}
            >
              {formatMoney(invoice.balance)}
            </dd>
          </dl>
          {invoice.taxTotal === 0 && (
            <p className="mt-3 text-xs text-ink-soft">
              No tax is applied. The tax rate is set in Settings and is TO BE CONFIRMED WITH HOTEL.
            </p>
          )}
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Payments">
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>When</th>
                  <th scope="col" className={TH}>Type</th>
                  <th scope="col" className={TH}>Method</th>
                  <th scope="col" className={TH}>Reference</th>
                  <th scope="col" className={TH}>Received by</th>
                  <th scope="col" className={`${TH} text-right`}>Amount</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {invoice.payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">
                      No payments yet.
                    </td>
                  </tr>
                ) : (
                  invoice.payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className={`${TD} whitespace-nowrap text-ink-soft`}>{formatDateTime(payment.paidAt)}</td>
                      <td className={`${TD} font-semibold ${payment.type === "REFUND" ? "text-danger" : "text-ink"}`}>
                        {payment.type === "REFUND" ? "Refund" : "Payment"}
                      </td>
                      <td className={TD}>{METHOD_LABELS[payment.method]}</td>
                      <td className={`${TD} text-ink-soft`}>{payment.reference ?? payment.notes ?? "—"}</td>
                      <td className={`${TD} text-ink-soft`}>{payment.receivedBy.fullName}</td>
                      <td className={`${TD} text-right tabular-nums`}>
                        {payment.type === "REFUND" ? "−" : ""}
                        {formatMoney(payment.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}