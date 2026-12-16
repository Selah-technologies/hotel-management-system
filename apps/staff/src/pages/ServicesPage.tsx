import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { createService, listServices, updateService } from "../api/services";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatMoney, isMoneyText } from "../lib/formatMoney";
import type { HotelService } from "../types/services";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

// Which form is open: none, a new service, or one service's edit form.
type Editor = { kind: "new" } | { kind: "edit"; id: string } | null;

type FormValues = { name: string; price: string; description: string; isActive: boolean };
type FieldName = "name" | "price";
type FormErrors = Partial<Record<FieldName, string>>;
const FIELD_ORDER: FieldName[] = ["name", "price"];

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim() === "") errors.name = "Enter the name of the service.";
  if (!isMoneyText(values.price)) errors.price = "Enter the price, for example 15 or 15.50.";
  return errors;
}

type FormProps = {
  initial: HotelService | null; // empty means a new service
  onDone: (message: string) => void;
  onCancel: () => void;
};

function ServiceForm({ initial, onDone, onCancel }: FormProps) {
  const isNew = initial === null;
  const [values, setValues] = useState<FormValues>({
    name: initial?.name ?? "",
    price: initial ? String(initial.price) : "",
    description: initial?.description ?? "",
    isActive: initial?.isActive ?? true,
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const errors: FormErrors = submitted ? validate(values) : {};

  function setField<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values);
    const firstMistake = FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(`svc-${firstMistake}`)?.focus();
      return;
    }

    const shared = {
      name: values.name.trim(),
      price: Number(values.price),
      description: values.description.trim() || null,
    };

    setSubmitting(true);
    try {
      if (initial) {
        const updated = await updateService(initial.id, { ...shared, isActive: values.isActive });
        onDone(`Saved ${updated.name}.`);
      } else {
        const created = await createService(shared);
        onDone(`Added ${created.name}.`);
      }
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]">
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">{isNew ? "New service" : `Edit ${initial.name}`}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="svc-name" label="Name" error={errors.name}>
          <input
            {...fieldProps("svc-name", errors.name)}
            type="text"
            autoComplete="off"
            autoFocus
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="svc-price" label="Price" error={errors.price}>
          <input
            {...fieldProps("svc-price", errors.price)}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={values.price}
            onChange={(event) => setField("price", event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="md:col-span-2">
          <FormField id="svc-description" label="Description (optional)">
            <textarea
              {...fieldProps("svc-description")}
              rows={2}
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        {!isNew && (
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(event) => setField("isActive", event.target.checked)}
                className="size-4"
              />
              Active (can be added to a stay)
            </label>
          </div>
        )}
      </div>
      {!isNew && (
        <p className="mt-3 text-sm text-ink-soft">
          Charges already added to a stay keep the price they had when they were added.
        </p>
      )}

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save service"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function ServicesPage() {
  const { data, loading, error, reload } = useLoad(listServices);
  const [editor, setEditor] = useState<Editor>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const list = data ?? [];
  const activeCount = list.filter((item) => item.isActive).length;
  const editedId = editor !== null && editor.kind === "edit" ? editor.id : null;
  const edited = editedId === null ? undefined : list.find((item) => item.id === editedId);

  function finish(message: string) {
    setEditor(null);
    setNotice(message);
    reload();
  }

  // Switch a service off (or on again) without opening the form.
  async function handleToggle(item: HotelService) {
    setActionError(null);
    setNotice(null);
    setBusyId(item.id);
    try {
      await updateService(item.id, {
        name: item.name,
        price: item.price,
        description: item.description ?? null,
        isActive: !item.isActive,
      });
      setNotice(
        item.isActive
          ? `${item.name} is switched off. It can no longer be added to a stay.`
          : `${item.name} is active again.`,
      );
      reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Services"
        description="Extra services guests can be charged for."
        actions={
          editor === null ? (
            <Button
              onClick={() => {
                setNotice(null);
                setEditor({ kind: "new" });
              }}
            >
              Add service
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && (
        <Notice>{notice}</Notice>
      )}

      {editor?.kind === "new" && <ServiceForm key="new" initial={null} onDone={finish} onCancel={() => setEditor(null)} />}
      {editor?.kind === "edit" && edited && (
        <ServiceForm key={edited.id} initial={edited} onDone={finish} onCancel={() => setEditor(null)} />
      )}

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      {loading && (
        <LoadingState label="Loading services…" />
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
          <p role="status" className="mb-2 text-sm text-ink-soft">
            {activeCount} of {list.length} services are active
          </p>
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Service</th>
                  <th scope="col" className={TH}>Price</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}>Actions</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-ink-soft">
                    <EmptyState title="No services yet." hint="Services that can be added to an invoice appear here." />
                    </td>
                  </tr>
                ) : (
                  list.map((item) => (
                    <tr key={item.id} className={item.isActive ? "hover:bg-sidebar" : "bg-sidebar/50"}>
                      <td className={TD}>
                        <p className="font-semibold text-ink">{item.name}</p>
                        {item.description ? <p className="text-xs text-ink-soft">{item.description}</p> : null}
                      </td>
                      <td className={`${TD} whitespace-nowrap font-display text-lg font-semibold tabular-nums text-ink`}>
                        {formatMoney(item.price)}
                      </td>
                      <td className={TD}>
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.isActive ? "bg-green-100 text-green-900" : "bg-slate-100 text-slate-900"
                          }`}
                        >
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                        {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className={TD}>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setNotice(null);
                              setEditor({ kind: "edit", id: item.id });
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant={item.isActive ? "danger" : "secondary"}
                            disabled={busyId !== null}
                            onClick={() => handleToggle(item)}
                          >
                            {busyId === item.id ? "Saving…" : item.isActive ? "Switch off" : "Switch on"}
                          </Button>
                        </div>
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