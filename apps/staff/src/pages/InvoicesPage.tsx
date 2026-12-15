import { useState } from "react";
import { listInvoices } from "../api/invoices";
import Button, { ButtonLink } from "../components/Button";
import { InvoiceStatusBadge, invoiceStatusLabel } from "../components/InvoiceBadges";
import PageHeader from "../components/PageHeader";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatMoney } from "../lib/formatMoney";
import { INVOICE_STATUSES } from "../types/invoices";
import type { InvoiceStatus } from "../types/invoices";
import LoadingState from "../components/LoadingState";

type Filter = InvoiceStatus | "ALL";

// Invoices waiting for money come first, then open ones, then finished ones.
const ORDER: Record<InvoiceStatus, number> = { ISSUED: 0, DRAFT: 1, PAID: 2, VOID: 3 };

export default function InvoicesPage() {
  const { data, loading, error, reload } = useLoad(listInvoices);
  const [filter, setFilter] = useState<Filter>("ALL");

  // Worked out on every render from the data and the chosen filter.
  const invoices = [...(data ?? [])].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || a.invoiceNumber.localeCompare(b.invoiceNumber),
  );
  const visible = filter === "ALL" ? invoices : invoices.filter((item) => item.status === filter);
  const owing = invoices.filter((item) => item.status === "ISSUED" && item.balance > 0).length;

  const filterButtons: { value: Filter; label: string; count: number }[] = [
    { value: "ALL", label: "All", count: invoices.length },
    ...INVOICE_STATUSES.map((status) => ({
      value: status,
      label: invoiceStatusLabel(status),
      count: invoices.filter((item) => item.status === status).length,
    })),
  ];

  return (
    <div>
      <PageHeader title="Invoices" description="Bills for guests: items, payments and what is still owed." />
      <SampleDataNotice />

      {loading && (
        <LoadingState label="Loading invoices…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {filterButtons.map((button) => (
              <Button
                key={button.value}
                size="sm"
                variant={filter === button.value ? "primary" : "secondary"}
                aria-pressed={filter === button.value}
                onClick={() => setFilter(button.value)}
              >
                {button.label} ({button.count})
              </Button>
            ))}
          </div>

          <p role="status" className="mb-2 text-sm text-ink-soft">
            {owing === 0 ? "No invoice is waiting for payment." : `${owing} issued invoice(s) with a balance due`}
          </p>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Invoice</th>
                  <th scope="col" className={TH}>Guest</th>
                  <th scope="col" className={TH}>Room</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={`${TH} text-right`}>Total</th>
                  <th scope="col" className={`${TH} text-right`}>Balance due</th>
                  <th scope="col" className={TH}>Actions</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-ink-soft">
                      No invoices with this status.
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => (
                    <tr key={item.id} className="hover:bg-sidebar">
                      <td className={`${TD} whitespace-nowrap font-semibold text-ink`}>{item.invoiceNumber}</td>
                      <td className={TD}>{item.guestName}</td>
                      <td className={TD}>
                        <RoomChip>{item.roomNumber}</RoomChip>
                      </td>
                      <td className={TD}>
                        <InvoiceStatusBadge status={item.status} />
                      </td>
                      <td className={`${TD} text-right tabular-nums`}>{formatMoney(item.total)}</td>
                      <td
                        className={`${TD} text-right font-semibold tabular-nums ${
                          item.status === "ISSUED" && item.balance > 0 ? "text-danger" : "text-ink-soft"
                        }`}
                      >
                        {formatMoney(item.balance)}
                      </td>
                      <td className={TD}>
                        <ButtonLink to={`/invoices/${item.id}`} variant="secondary" size="sm">
                          View
                        </ButtonLink>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}