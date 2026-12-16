import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { recordRefund } from "../api/invoices";
import { formatMoney, isMoneyText } from "../lib/formatMoney";
import { PAYMENT_METHOD_LABELS } from "../lib/paymentLabels";
import { PAYMENT_METHODS } from "../types/invoices";
import type { PaymentMethod } from "../types/invoices";
import Button from "./Button";
import FormField, { fieldProps, INPUT_CLASS } from "./FormField";

type RefundFormProps = {
  invoiceId: string;
  maxRefund: number; // what has been paid and not given back
  onDone: (message: string) => void;
  onCancel: () => void;
};

const cents = (amount: number) => Math.round(amount * 100);

// Gives money back. It is a new line on the invoice. Nothing already recorded is changed.
export default function RefundForm({ invoiceId, maxRefund, onDone, onCancel }: RefundFormProps) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Friendly checks only. The backend repeats them.
  function checkAmount(): string | undefined {
    if (!isMoneyText(amount)) return "Enter the amount, for example 20 or 20.50.";
    if (Number(amount) <= 0) return "The amount must be more than 0.";
    if (cents(Number(amount)) > cents(maxRefund)) {
      return `More than the amount paid (${formatMoney(maxRefund)}).`;
    }
    return undefined;
  }
  function checkReason(): string | undefined {
    return reason.trim() === "" ? "Enter the reason for the refund." : undefined;
  }

  const amountError = submitted ? checkAmount() : undefined;
  const reasonError = submitted ? checkReason() : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (checkAmount()) {
      document.getElementById("refund-amount")?.focus();
      return;
    }
    if (checkReason()) {
      document.getElementById("refund-reason")?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await recordRefund(invoiceId, { amount: Number(amount), method, reason: reason.trim() });
      onDone(`Refunded ${formatMoney(Number(amount))}. It is recorded in the audit log.`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-red-300 bg-white p-5">
      <h2 className="mb-1 font-display text-xl font-semibold text-ink">Refund</h2>
      <p className="mb-4 text-sm text-ink-soft">
        Paid so far: {formatMoney(maxRefund)}. A refund cannot be more than this. Who approves refunds is not decided
        yet (TO BE CONFIRMED WITH HOTEL).
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="refund-amount" label="Amount to refund" error={amountError}>
          <input
            {...fieldProps("refund-amount", amountError)}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="refund-method" label="Paid back by">
          <select
            {...fieldProps("refund-method")}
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
        <div className="md:col-span-2">
          <FormField id="refund-reason" label="Reason" error={reasonError}>
            <textarea
              {...fieldProps("refund-reason", reasonError)}
              rows={2}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      </div>

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" variant="danger" className="border border-danger" disabled={submitting}>
          {submitting ? "Saving…" : "Confirm refund"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}