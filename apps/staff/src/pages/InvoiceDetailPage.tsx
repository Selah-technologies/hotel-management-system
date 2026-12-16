import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { getInvoice } from "../api/invoices";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import AddChargeForm from "../components/AddChargeForm";
import Button from "../components/Button";
import { InvoiceStatusBadge } from "../components/InvoiceBadges";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import PaymentForm from "../components/PaymentForm";
import RefundForm from "../components/RefundForm";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatDateTime } from "../lib/formatDateTime";
import { formatMoney } from "../lib/formatMoney";
import { netPaid } from "../lib/invoiceMath";
import { PAYMENT_METHOD_LABELS } from "../lib/paymentLabels";
import EmptyState from "../components/EmptyState";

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

      {notice && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}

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
                       <EmptyState title="No items yet." hint="Room nights and service charges appear here." />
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
        <Panel title="Payments and refunds">
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>When</th>
                  <th scope="col" className={TH}>Type</th>
                  <th scope="col" className={TH}>Method</th>
                  <th scope="col" className={TH}>Reference or reason</th>
                  <th scope="col" className={TH}>Recorded by</th>
                  <th scope="col" className={`${TH} text-right`}>Amount</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {invoice.payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">
                     <EmptyState title="No payments yet." hint="Payments and refunds appear here." />
                    </td>
                  </tr>
                ) : (
                  invoice.payments.map((payment) => (
                    <tr key={payment.id}>
                      <td className={`${TD} whitespace-nowrap text-ink-soft`}>{formatDateTime(payment.paidAt)}</td>
                      <td className={`${TD} font-semibold ${payment.type === "REFUND" ? "text-danger" : "text-ink"}`}>
                        {payment.type === "REFUND" ? "Refund" : "Payment"}
                      </td>
                      <td className={TD}>{PAYMENT_METHOD_LABELS[payment.method]}</td>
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