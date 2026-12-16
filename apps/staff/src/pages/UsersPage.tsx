import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { createUser, listUsers, setUserActive } from "../api/users";
import { ROLE_LABELS, STAFF_ROLES } from "../auth/standInUser";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatDate } from "../lib/formatDate";
import type { StaffUser, UserRole } from "../types/users";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

type FormValues = { fullName: string; email: string; role: UserRole };
type FormErrors = Partial<Record<"fullName" | "email", string>>;

const EMPTY_FORM: FormValues = { fullName: "", email: "", role: "RECEPTIONIST" };

// Friendly checks only. The backend repeats them.
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.fullName.trim() === "") errors.fullName = "Enter the person's full name.";
  if (values.email.trim() === "") {
    errors.email = "Enter an email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, for example name@example.com.";
  }
  return errors;
}

// The same pill shape as the other badges. Green = active, grey = closed.
function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        active ? "bg-green-100 text-green-900" : "bg-slate-100 text-slate-900"
      }`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export default function UsersPage() {
  const { data, loading, error, reload } = useLoad(listUsers);
  const [showForm, setShowForm] = useState(false);
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const users = data ?? [];
  const activeCount = users.filter((item) => item.isActive).length;

  // Derived, not stored: after the first "Save" press the messages follow every keystroke.
  const errors: FormErrors = submitted ? validate(values) : {};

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
      document.getElementById(`user-${firstMistake}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const created = await createUser({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        role: values.role,
      });
      closeForm();
      setNotice(`Added ${created.fullName} as ${ROLE_LABELS[created.role]}.`);
      reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(item: StaffUser) {
    setActionError(null);
    setNotice(null);
    setBusyId(item.id);
    try {
      await setUserActive(item.id, !item.isActive);
      setNotice(
        item.isActive
          ? `${item.fullName} is deactivated and can no longer sign in. Their history is kept.`
          : `${item.fullName} is active again.`,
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
        title="Users"
        description="Staff accounts and their roles."
        actions={
          !showForm ? (
            <Button
              onClick={() => {
                setNotice(null);
                setShowForm(true);
              }}
            >
              Add user
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && (
        <Notice>{notice}</Notice>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]"
        >
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">New staff account</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <FormField id="user-fullName" label="Full name" error={errors.fullName}>
                <input
                  {...fieldProps("user-fullName", errors.fullName)}
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={values.fullName}
                  onChange={(event) => setValues((previous) => ({ ...previous, fullName: event.target.value }))}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
            <FormField id="user-email" label="Email" error={errors.email}>
              <input
                {...fieldProps("user-email", errors.email)}
                type="email"
                autoComplete="off"
                value={values.email}
                onChange={(event) => setValues((previous) => ({ ...previous, email: event.target.value }))}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id="user-role" label="Role">
              <select
                {...fieldProps("user-role")}
                value={values.role}
                onChange={(event) => {
                  const next = STAFF_ROLES.find((item) => item === event.target.value);
                  if (next) setValues((previous) => ({ ...previous, role: next }));
                }}
                className={INPUT_CLASS}
              >
                {STAFF_ROLES.map((item) => (
                  <option key={item} value={item}>
                    {ROLE_LABELS[item]}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <p className="mt-3 text-sm text-ink-soft">
            How the first password is set is not decided yet (TO BE CONFIRMED WITH MEMBER 2).
          </p>

          {formError ? (
            <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
              {formError}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save account"}
            </Button>
            <Button variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      {loading && (
        <LoadingState label="Loading accounts…" />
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
            {activeCount} of {users.length} accounts are active
          </p>
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Name</th>
                  <th scope="col" className={TH}>Email</th>
                  <th scope="col" className={TH}>Role</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}>Last sign-in</th>
                  <th scope="col" className={TH}>Actions</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                     <EmptyState title="No staff accounts yet." hint="Staff accounts appear here once they are added." />
                    </td>
                  </tr>
                ) : (
                  users.map((item) => (
                    <tr key={item.id} className={item.isActive ? "hover:bg-sidebar" : "bg-sidebar/50"}>
                      <td className={`${TD} font-semibold text-ink`}>
                        <span className="flex items-center gap-2.5">
                          <Avatar name={item.fullName} />
                          {item.fullName}
                        </span>
                      </td>
                      <td className={`${TD} text-ink-soft`}>{item.email}</td>
                      <td className={TD}>
                        <span className="inline-block whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-900">
                          {ROLE_LABELS[item.role]}
                        </span>
                      </td>
                      <td className={TD}>
                        <ActiveBadge active={item.isActive} />
                      </td>
                      <td className={`${TD} whitespace-nowrap text-ink-soft`}>
                        {item.lastLoginAt ? formatDate(item.lastLoginAt.slice(0, 10)) : "Never"}
                      </td>
                      <td className={TD}>
                        <Button
                          size="sm"
                          variant={item.isActive ? "danger" : "secondary"}
                          disabled={busyId !== null}
                          onClick={() => handleToggle(item)}
                        >
                          {busyId === item.id ? "Saving…" : item.isActive ? "Deactivate" : "Activate"}
                        </Button>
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