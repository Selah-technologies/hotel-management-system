import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { createGuest, listGuests } from "../api/guests";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

type FormValues = { fullName: string; phone: string; email: string };
type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY_FORM: FormValues = { fullName: "", phone: "", email: "" };

// Friendly checks only. The backend repeats them. Phone format is TO BE CONFIRMED WITH HOTEL.
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.fullName.trim() === "") errors.fullName = "Enter the guest's full name.";
  if (values.email.trim() !== "" && !/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, for example name@example.com.";
  }
  return errors;
}

export default function GuestsPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useLoad(listGuests);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canManage = hasAnyPermission(user, ["guests.manage"]);
  const guests = data ?? [];
  const needle = query.trim().toLowerCase();
  // Worked out on every render from the data and the search box. Not stored in state.
  const visible = guests.filter(
    (item) =>
      needle === "" ||
      item.fullName.toLowerCase().includes(needle) ||
      (item.email ?? "").toLowerCase().includes(needle) ||
      (item.phone ?? "").toLowerCase().includes(needle),
  );

  // Derived, not stored: after the first "Save" press the messages follow every keystroke.
  const errors: FormErrors = submitted ? validate(values) : {};

  function setField(name: keyof FormValues, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function closeForm() {
    setShowForm(false);
    setValues(EMPTY_FORM);
    setSubmitted(false);
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values);
    const firstMistake = (["fullName", "email"] as const).find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(`guest-${firstMistake}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const created = await createGuest({
        fullName: values.fullName.trim(),
        phone: values.phone.trim() || undefined,
        email: values.email.trim() || undefined,
      });
      closeForm();
      setNotice(`Added ${created.fullName}.`);
      reload(); // load the list again so the new guest appears
    } catch (err) {
      // For example the server saying the email already exists.
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Guests"
        description="Find a guest by name, phone or email."
        actions={
          canManage && !showForm ? (
            <Button
              onClick={() => {
                setNotice(null);
                setShowForm(true);
              }}
            >
              Add guest
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && (
        <Notice>{notice}</Notice>
      )}

      {canManage && showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]"
        >
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">New guest</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <FormField id="guest-fullName" label="Full name" error={errors.fullName}>
                <input
                  {...fieldProps("guest-fullName", errors.fullName)}
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={values.fullName}
                  onChange={(event) => setField("fullName", event.target.value)}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
            <FormField id="guest-phone" label="Phone (optional)">
              <input
                {...fieldProps("guest-phone")}
                type="tel"
                autoComplete="off"
                value={values.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id="guest-email" label="Email (optional)" error={errors.email}>
              <input
                {...fieldProps("guest-email", errors.email)}
                type="email"
                autoComplete="off"
                value={values.email}
                onChange={(event) => setField("email", event.target.value)}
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
              {submitting ? "Saving…" : "Save guest"}
            </Button>
            <Button variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {loading && (
        <LoadingState label="Loading guests…" />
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
          <div className="mb-4 md:w-80">
            <label htmlFor="guest-search" className="block text-sm font-semibold text-ink">
              Search
            </label>
            <div className="mt-1">
              <input
                id="guest-search"
                type="search"
                placeholder="Name, phone or email"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <p role="status" className="mb-2 text-sm text-ink-soft">
            Showing {visible.length} of {guests.length} guests
          </p>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Name</th>
                  <th scope="col" className={TH}>Phone</th>
                  <th scope="col" className={TH}>Email</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-ink-soft">
                      <EmptyState
  title={needle !== "" ? "No guests match your search." : "No guests yet."}
  hint={needle !== "" ? "Try a shorter search." : "Guests appear here once they are added."}
/>
                      {needle !== "" && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="mt-3"
                          onClick={() => setQuery("")}
                        >
                          Clear search
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => (
                    <tr key={item.id} className="hover:bg-sidebar">
                      <td className={`${TD} font-semibold text-ink`}>
                        <span className="flex items-center gap-2.5">
                          <Avatar name={item.fullName} />
                          {item.fullName}
                        </span>
                      </td>
                      <td className={`${TD} text-ink-soft`}>{item.phone ?? "—"}</td>
                      <td className={`${TD} text-ink-soft`}>{item.email ?? "—"}</td>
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