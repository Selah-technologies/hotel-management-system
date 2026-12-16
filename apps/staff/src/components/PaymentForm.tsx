import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { recordPayment } from "../api/invoices";
import { formatMoney, isMoneyText } from "../lib/formatMoney";
import { PAYMENT_METHOD_LABELS } from "../lib/paymentLabels";
import { PAYMENT_METHODS } from "../types/invoices";
import type { InvoiceStatus, PaymentMethod } from "../types/invoices";
import Button from "./Button";
import FormField, { fieldProps, INPUT_CLASS } from "./FormField";

type PaymentFormProps = {
  invoiceId: string;
  status: InvoiceStatus;
  balance: number;
  onDone: (message: string) => void;
  onCancel: () => void;
};

const cents = (amount: number) => Math.round(amount * 100);

// Records a payment. A payment is never edited later: a mistake is corrected by a refund.
export default function PaymentForm({ invoiceId, status, balance, onDone, onCancel }: PaymentFormProps) {
  // On an issued invoice the usual payment is the whole balance, so it is filled in.
  const [amount, setAmount] = useState(status === "ISSUED" ? String(balance) : "");
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Friendly checks only. The backend repeats them (including the overpayment rule).
  function checkAmount(): string | undefined {
    if (!isMoneyText(amount)) return "Enter the amount, for example 50 or 50.25.";
    if (Number(amount) <= 0) return "The amount must be more than 0.";
    if (status === "ISSUED" && cents(Number(amount)) > cents(balance)) {
      return `More than the balance due (${formatMoney(balance)}).`;
    }
    return undefined;
  }
  const amountError = submitted ? checkAmount() : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (checkAmount()) {
      document.getElementById("payment-amount")?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await recordPayment(invoiceId, {
        amount: Number(amount),
        method,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
      });
      onDone(`Payment of ${formatMoney(Number(amount))} recorded (${PAYMENT_METHOD_LABELS[method].toLowerCase()}).`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]">
      <h2 className="mb-1 font-display text-xl font-semibold text-ink">Record a payment</h2>
      <p className="mb-4 text-sm text-ink-soft">
        Balance due: {formatMoney(balance)}. A recorded payment cannot be edited. A mistake is corrected with a refund.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="payment-amount" label="Amount" error={amountError}>
          <input
            {...fieldProps("payment-amount", amountError)}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="payment-method" label="Method">
          <select
            {...fieldProps("payment-method")}
            value={method}
            onChange={(event) => {
              const next = PAYMENT_METHODS.find((item) => item === event.target.value);
              if (next) setMethod(next);
            }}
            className={INPUT_CLASS}
          >
            {PAYMENT_METHODS.map((item) => (
              <option key={item} value={item}>
                {PAYMENT_METHOD_LABELS[item]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="payment-reference" label="Reference (optional)">
          <input
            {...fieldProps("payment-reference")}
            type="text"
            autoComplete="off"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="payment-notes" label="Notes (optional)">
          <input
            {...fieldProps("payment-notes")}
            type="text"
            autoComplete="off"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Record payment"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}