import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { getInvoice } from "../api/invoices";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import AddChargeForm from "../components/AddChargeForm";
import Button from "../components/Button";
import { InvoiceStatusBadge } from "../components/InvoiceBadges";
import { CARD } from "../components/cardStyles";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import PaymentForm from "../components/PaymentForm";
import RefundForm from "../components/RefundForm";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TBODY, TD, TH } from "../components/tableStyles";
import { HOTEL_NAME } from "../config";
import { useLoad } from "../hooks/useLoad";
import { formatDateTime } from "../lib/formatDateTime";
import { formatMoney } from "../lib/formatMoney";
import { netPaid } from "../lib/invoiceMath";
import { PAYMENT_METHOD_LABELS } from "../lib/paymentLabels";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

// Which form is open: none, the charge form, the payment form or the refund form.
type Editor = "charge" | "payment" | "refund" | null;

export default function InvoiceDetailPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  // useCallback keeps the same function between renders, so useLoad does not load forever.
  const load = useCallback(() => getInvoice(id), [id]);
  const { data: invoice, loading, error, reload } = useLoad(load);
  const [editor, setEditor] = useState<Editor>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Convenience only: the backend decides who may add charges, record payments or refund.
  const canCharge = hasAnyPermission(user, ["services.order"]);
  const canPay = hasAnyPermission(user, ["payments.record"]);
  const canRefund = hasAnyPermission(user, ["payments.refund"]);

  const backLink = (
    <Link
      to="/invoices"
      className="mb-4 inline-block text-sm text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      Back to Invoices
    </Link>
  );

  if (loading) {
    return (
      <div>
        {backLink}
        <LoadingState label="Loading invoice…" />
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
  const paidNet = netPaid(invoice.payments);
  // Charges only while the guest is in the hotel. Payments until the invoice is paid or void.
  // A refund needs money that was paid and not given back.
  const showChargeButton = canCharge && isDraft && editor === null;
  const showPayButton = canPay && (isDraft || owing) && editor === null;
  const showRefundButton = canRefund && invoice.status !== "VOID" && paidNet > 0 && editor === null;

  function open(next: Editor) {
    setNotice(null);
    setEditor(next);
  }

  function finish(message: string) {
    setEditor(null);
    setNotice(message);
    reload();
  }

  return (
    <div>
      {backLink}
      <PageHeader
        title={`Invoice ${invoice.invoiceNumber}`}
        description={`${invoice.guestName}, room ${invoice.roomNumber}`}
        actions={
          showChargeButton || showPayButton || showRefundButton ? (
            <div className="flex flex-wrap gap-2">
              {showChargeButton && (
                <Button variant="secondary" onClick={() => open("charge")}>
                  Add charge
                </Button>
              )}
              {showPayButton && <Button onClick={() => open("payment")}>Record payment</Button>}
              {showRefundButton && (
                <Button variant="danger" className="border border-danger" onClick={() => open("refund")}>
                  Refund
                </Button>
              )}
            </div>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && <Notice>{notice}</Notice>}

      {editor === "charge" && (
        <AddChargeForm invoiceId={invoice.id} onDone={finish} onCancel={() => setEditor(null)} />
      )}
      {editor === "payment" && (
        <PaymentForm
          invoiceId={invoice.id}
          status={invoice.status}
          balance={invoice.balance}
          onDone={finish}
          onCancel={() => setEditor(null)}
        />
      )}
      {editor === "refund" && (
        <RefundForm invoiceId={invoice.id} maxRefund={paidNet} onDone={finish} onCancel={() => setEditor(null)} />
      )}

      {isDraft && (
        <p className="mb-4 max-w-prose rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-ink">
          This invoice is still open while the guest is in the hotel. The totals become final at check-out.
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* The bill itself, laid out like a printed invoice. */}
        <section aria-label="Invoice" className={`${CARD} overflow-hidden`}>
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-sidebar px-5 py-5 md:px-6">
            <div>
              <p className="font-display text-xl font-semibold text-ink">{HOTEL_NAME}</p>
              <div aria-hidden="true" className="mt-1.5 h-0.5 w-8 rounded-full bg-brass" />
              <p className="mt-3 text-xs font-semibold tracking-wide text-ink-soft">Billed to</p>
              <p className="text-sm font-semibold text-ink">{invoice.guestName}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                Room <RoomChip>{invoice.roomNumber}</RoomChip>
              </p>
            </div>
            <div className="md:text-right">
              <InvoiceStatusBadge status={invoice.status} />
              <p className="mt-2 font-display text-lg font-semibold text-ink">{invoice.invoiceNumber}</p>
              {invoice.issuedAt ? (
                <p className="text-sm text-ink-soft">Issued {formatDateTime(invoice.issuedAt)}</p>
              ) : null}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className={TABLE}>
              <thead className="border-b border-line">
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
                      <EmptyState title="No items yet." hint="Room nights and service charges appear here." />
                    </td>
                  </tr>
                ) : (
                  invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className={TD}>{item.description}</td>
                      <td className={`${TD} text-right tabular-nums`}>{item.quantity}</td>
                      <td className={`${TD} text-right tabular-nums text-ink-soft`}>{formatMoney(item.unitPrice)}</td>
                      <td className={`${TD} text-right tabular-nums font-semibold text-ink`}>{formatMoney(item.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <dl className="ml-auto grid max-w-xs grid-cols-[1fr_auto] gap-y-2 border-t border-line px-5 py-4 text-sm md:px-6">
            <dt className="pr-6 text-ink-soft">Subtotal</dt>
            <dd className="text-right tabular-nums text-ink">{formatMoney(invoice.subtotal)}</dd>
            {invoice.taxTotal > 0 && (
              <>
                <dt className="pr-6 text-ink-soft">Tax</dt>
                <dd className="text-right tabular-nums text-ink">{formatMoney(invoice.taxTotal)}</dd>
              </>
            )}
            <dt className="border-t border-line pr-6 pt-2 font-semibold text-ink">{isDraft ? "Total so far" : "Total"}</dt>
            <dd className="border-t border-line pt-2 text-right font-display text-lg font-semibold tabular-nums text-ink">
              {formatMoney(invoice.total)}
            </dd>
          </dl>
          {invoice.taxTotal === 0 && (
            <p className="border-t border-line px-5 py-3 text-xs text-ink-soft md:px-6">
              No tax is applied. The tax rate is set in Settings and is TO BE CONFIRMED WITH HOTEL.
            </p>
          )}
        </section>

        <div className="order-first space-y-4 lg:order-none">
          {/* What matters most to the person at the desk: how much is still owed. */}
          <section aria-label="Balance due" className="rounded-xl bg-deep p-5 text-white shadow-[0_1px_2px_rgba(11,61,62,0.2)]">
            <p className="text-sm text-white/70">Balance due</p>
            <p className="mt-1 font-display text-5xl font-semibold tabular-nums">{formatMoney(invoice.balance)}</p>
            <p className="mt-3 inline-block rounded-full bg-white/12 px-3 py-1 text-xs font-semibold">
              {isDraft ? "Open while the guest stays" : owing ? "Waiting for payment" : "Nothing owed"}
            </p>
            <p className="mt-3 text-sm text-white/70">Paid so far: {formatMoney(paidNet)}</p>
          </section>

          <Panel title="Payments and refunds">
            {invoice.payments.length === 0 ? (
              <EmptyState title="No payments yet." hint="Payments and refunds appear here." />
            ) : (
              <ol className="space-y-4">
                {invoice.payments.map((payment) => {
                  const isRefund = payment.type === "REFUND";
                  return (
                    <li key={payment.id} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                          isRefund ? "bg-red-100 text-red-900" : "bg-green-100 text-green-900"
                        }`}
                      >
                        {isRefund ? "−" : "+"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className={`text-sm font-semibold ${isRefund ? "text-danger" : "text-ink"}`}>
                            {isRefund ? "Refund" : "Payment"} · {PAYMENT_METHOD_LABELS[payment.method]}
                          </p>
                          <p className="text-sm font-semibold tabular-nums text-ink">
                            {isRefund ? "−" : ""}
                            {formatMoney(payment.amount)}
                          </p>
                        </div>
                        <p className="text-xs text-ink-soft">
                          {formatDateTime(payment.paidAt)} · {payment.receivedBy.fullName}
                        </p>
                        {payment.reference ?? payment.notes ? (
                          <p className="mt-0.5 text-xs text-ink-soft">{payment.reference ?? payment.notes}</p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
