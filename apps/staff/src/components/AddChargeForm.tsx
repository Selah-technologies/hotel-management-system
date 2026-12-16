import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { addCharge } from "../api/invoices";
import { listServices } from "../api/services";
import { useLoad } from "../hooks/useLoad";
import { formatMoney } from "../lib/formatMoney";
import Button from "./Button";
import FormField, { fieldProps, INPUT_CLASS } from "./FormField";
import LoadingState from "./LoadingState";

type AddChargeFormProps = {
  invoiceId: string;
  onDone: (message: string) => void;
  onCancel: () => void;
};

// Adds a service charge to an open invoice. The price is copied from the catalogue now.
export default function AddChargeForm({ invoiceId, onDone, onCancel }: AddChargeFormProps) {
  const services = useLoad(listServices);
  const [serviceId, setServiceId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Only services that are switched on can be chosen.
  const choices = (services.data ?? []).filter((item) => item.isActive);
  const chosen = choices.find((item) => item.id === serviceId);
  const qty = Number(quantity);
  const qtyOk = Number.isInteger(qty) && qty >= 1;

  // Derived, not stored: the messages follow every keystroke after the first Save press.
  const errors = {
    serviceId: submitted && serviceId === "" ? "Choose a service." : undefined,
    quantity: submitted && !qtyOk ? "Enter a whole number, 1 or more." : undefined,
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (serviceId === "" || !qtyOk || !chosen) {
      document.getElementById(serviceId === "" ? "charge-serviceId" : "charge-quantity")?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await addCharge(invoiceId, { serviceId, quantity: qty, notes: notes.trim() || null });
      onDone(`Added ${chosen.name} × ${qty} to the invoice.`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  if (services.loading) {
    return (
      <LoadingState label="Loading services…" />
    );
  }

  if (services.error) {
    return (
      <div role="alert" className="mb-4 rounded-xl border border-line bg-white p-6">
        <p className="text-sm text-danger">{services.error}</p>
        <Button className="mt-3" onClick={services.reload}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]">
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">Add a service charge</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="charge-serviceId" label="Service" error={errors.serviceId}>
          <select
            {...fieldProps("charge-serviceId", errors.serviceId)}
            autoFocus
            value={serviceId}
            onChange={(event) => setServiceId(event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">Choose a service</option>
            {choices.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}, {formatMoney(item.price)}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="charge-quantity" label="Quantity" error={errors.quantity}>
          <input
            {...fieldProps("charge-quantity", errors.quantity)}
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="md:col-span-2">
          <FormField id="charge-notes" label="Notes (optional)">
            <input
              {...fieldProps("charge-notes")}
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      </div>
      {chosen && qtyOk && (
        <p className="mt-3 text-sm text-ink-soft">
          Amount: {qty} × {formatMoney(chosen.price)} = {formatMoney((Math.round(chosen.price * 100) * qty) / 100)}
        </p>
      )}

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Add charge"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}