import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { ApiError } from "../api/client";
import { listMaintenance, reportMaintenance, updateMaintenanceStatus } from "../api/maintenance";
import { listRooms } from "../api/rooms";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { formatDate } from "../lib/formatDate";
import { daysFromTodayIso } from "../lib/today";
import { SEVERITIES } from "../types/maintenance";
import type {
  MaintenanceRequest,
  MaintenanceStatus,
  ReportMaintenanceInput,
  Severity,
} from "../types/maintenance";
import type { Reservation } from "../types/reservations";

const SEVERITY_LABELS: Record<Severity, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

const STATUS_LABELS: Record<MaintenanceStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
};

// What a manager can do next, by current status (the same order the backend allows).
const NEXT_ACTIONS: Record<MaintenanceStatus, { label: string; to: MaintenanceStatus }[]> = {
  OPEN: [
    { label: "Start work", to: "IN_PROGRESS" },
    { label: "Cancel", to: "CANCELLED" },
  ],
  IN_PROGRESS: [
    { label: "Resolve", to: "RESOLVED" },
    { label: "Cancel", to: "CANCELLED" },
  ],
  RESOLVED: [],
  CANCELLED: [],
};

// A small label. The words always show, so colour is never the only signal.
function Pill({ text, strong }: { text: string; strong?: boolean }) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        strong ? "border-danger text-danger" : "border-line text-ink-soft"
      }`}
    >
      {text}
    </span>
  );
}

type FormValues = {
  title: string;
  description: string;
  roomId: string;
  severity: Severity;
  blocksRoom: boolean;
  blockFrom: string;
  blockUntil: string;
};
type FormErrors = Partial<Record<"title" | "roomId" | "blockFrom" | "blockUntil", string>>;

function emptyForm(): FormValues {
  return {
    title: "",
    description: "",
    roomId: "",
    severity: "MEDIUM",
    blocksRoom: false,
    blockFrom: daysFromTodayIso(0),
    blockUntil: "",
  };
}

// Friendly checks only. The backend repeats them (including the block-date rule).
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.title.trim() === "") errors.title = "Describe the problem in a few words.";
  if (values.blocksRoom) {
    if (values.roomId === "") errors.roomId = "Choose the room that cannot be sold.";
    if (values.blockFrom === "") errors.blockFrom = "Choose the first day the room cannot be sold.";
    if (
      values.blockUntil !== "" &&
      values.blockFrom !== "" &&
      values.blockUntil <= values.blockFrom
    ) {
      errors.blockUntil = "The last day must be after the first day.";
    }
  }
  return errors;
}

function describeBlock(item: MaintenanceRequest): string {
  if (!item.blocksRoom || !item.blockFrom) return "No";
  const from = formatDate(item.blockFrom);
  return item.blockUntil ? `${from} to ${formatDate(item.blockUntil)}` : `From ${from}, no end date`;
}

export default function MaintenancePage() {
  const { user } = useAuth();
  const canManage = hasAnyPermission(user, ["maintenance.manage"]);
  const canViewReservations = hasAnyPermission(user, ["reservations.view"]);

  // Only managers load the list (hooks cannot be conditional, so the loader decides).
  const loadRequests = useCallback(
    () => (canManage ? listMaintenance() : Promise.resolve<MaintenanceRequest[]>([])),
    [canManage],
  );
  const requests = useLoad(loadRequests);
  const rooms = useLoad(listRooms);

  const [showForm, setShowForm] = useState(false);
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [affected, setAffected] = useState<Reservation[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Derived, not stored: after the first "Save" press the messages follow every keystroke.
  const errors: FormErrors = submitted ? validate(values) : {};

  // K is "one of the field names" and the value must be the type of THAT field.
  function setField<K extends keyof FormValues>(name: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function closeForm() {
    setShowForm(false);
    setValues(emptyForm());
    setSubmitted(false);
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values);
    const firstMistake = (["title", "roomId", "blockFrom", "blockUntil"] as const).find(
      (name) => found[name],
    );
    if (firstMistake) {
      document.getElementById(`maint-${firstMistake}`)?.focus();
      return;
    }

    const input: ReportMaintenanceInput = {
      title: values.title.trim(),
      description: values.description.trim() || undefined,
      roomId: values.roomId || undefined,
      severity: values.severity,
      blocksRoom: values.blocksRoom,
      blockFrom: values.blocksRoom ? values.blockFrom : undefined,
      blockUntil: values.blocksRoom && values.blockUntil !== "" ? values.blockUntil : undefined,
    };

    setSubmitting(true);
    try {
      const result = await reportMaintenance(input);
      const roomNumber = result.request.room?.roomNumber;
      closeForm();
      setAffected(result.affectedReservations);
      setNotice(
        result.request.blocksRoom && roomNumber
          ? `Issue reported. Room ${roomNumber} is blocked from ${formatDate(result.request.blockFrom ?? "")}.`
          : "Issue reported.",
      );
      requests.reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatus(item: MaintenanceRequest, status: MaintenanceStatus) {
    setActionError(null);
    setNotice(null);
    setAffected([]);
    setBusyId(item.id);
    try {
      await updateMaintenanceStatus(item.id, status);
      const roomNumber = item.room?.roomNumber;
      setNotice(
        status === "RESOLVED" && item.blocksRoom && roomNumber
          ? `Resolved. If room ${roomNumber} was out of service, it now shows as Dirty so it is cleaned before it is sold again.`
          : `Marked ${STATUS_LABELS[status].toLowerCase()}.`,
      );
      requests.reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description={
          canManage
            ? "Report problems and keep track of repairs."
            : "Report a problem with a room or a common area."
        }
      />
      <SampleDataNotice />

      {notice && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}

      {affected.length > 0 && (
        <div role="alert" className="mb-4 rounded-xl border border-danger bg-white p-4">
          <p className="text-sm font-semibold text-ink">
            {affected.length} {affected.length === 1 ? "reservation overlaps" : "reservations overlap"} this block
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Nothing was cancelled. A person needs to move or contact these guests.
          </p>
          <ul className="mt-2 list-inside list-disc text-sm text-ink">
            {affected.map((item) =>
              canViewReservations ? (
                <li key={item.id}>
                  <Link
                    to={`/reservations/${item.id}`}
                    className="underline outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    {item.code}
                  </Link>{" "}
                  ({item.guest.fullName})
                </li>
              ) : (
                <li key={item.id}>{item.code}</li>
              ),
            )}
          </ul>
        </div>
      )}

      {!showForm && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setAffected([]);
              setShowForm(true);
            }}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            Report an issue
          </button>
        </div>
      )}

      {showForm && (
        <>
          {rooms.loading && (
            <p role="status" className="mb-4 text-sm text-ink-soft">
              Loading rooms…
            </p>
          )}
          {!rooms.loading && rooms.error && (
            <div role="alert" className="mb-4 rounded-xl border border-line bg-white p-6">
              <p className="text-sm text-danger">{rooms.error}</p>
              <button
                type="button"
                onClick={rooms.reload}
                className="mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              >
                Try again
              </button>
            </div>
          )}
          {!rooms.loading && !rooms.error && (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="mb-6 max-w-2xl rounded-xl border border-line bg-white p-6"
            >
              <h2 className="mb-4 text-base font-semibold text-ink">Report an issue</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <FormField id="maint-title" label="What is wrong?" error={errors.title}>
                    <input
                      {...fieldProps("maint-title", errors.title)}
                      type="text"
                      autoComplete="off"
                      autoFocus
                      value={values.title}
                      onChange={(event) => setField("title", event.target.value)}
                      className={INPUT_CLASS}
                    />
                  </FormField>
                </div>
                <FormField id="maint-roomId" label="Room (empty for a common area)" error={errors.roomId}>
                  <select
                    {...fieldProps("maint-roomId", errors.roomId)}
                    value={values.roomId}
                    onChange={(event) => setField("roomId", event.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">No room (common area)</option>
                    {(rooms.data ?? []).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.roomNumber}, {item.roomType.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField id="maint-severity" label="How serious is it?">
                  <select
                    {...fieldProps("maint-severity")}
                    value={values.severity}
                    onChange={(event) => {
                      const next = SEVERITIES.find((item) => item === event.target.value);
                      if (next) setField("severity", next);
                    }}
                    className={INPUT_CLASS}
                  >
                    {SEVERITIES.map((item) => (
                      <option key={item} value={item}>
                        {SEVERITY_LABELS[item]}
                      </option>
                    ))}
                  </select>
                </FormField>
                <div className="md:col-span-2">
                  <FormField id="maint-description" label="Details (optional)">
                    <textarea
                      {...fieldProps("maint-description")}
                      rows={3}
                      value={values.description}
                      onChange={(event) => setField("description", event.target.value)}
                      className={INPUT_CLASS}
                    />
                  </FormField>
                </div>
                <div className="md:col-span-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={values.blocksRoom}
                      onChange={(event) => setField("blocksRoom", event.target.checked)}
                      className="size-4"
                    />
                    This room cannot be sold until it is fixed
                  </label>
                </div>
                {values.blocksRoom && (
                  <>
                    <FormField id="maint-blockFrom" label="Blocked from" error={errors.blockFrom}>
                      <input
                        {...fieldProps("maint-blockFrom", errors.blockFrom)}
                        type="date"
                        value={values.blockFrom}
                        onChange={(event) => setField("blockFrom", event.target.value)}
                        className={INPUT_CLASS}
                      />
                    </FormField>
                    <FormField
                      id="maint-blockUntil"
                      label="Blocked until (leave empty if not known)"
                      error={errors.blockUntil}
                    >
                      <input
                        {...fieldProps("maint-blockUntil", errors.blockUntil)}
                        type="date"
                        value={values.blockUntil}
                        onChange={(event) => setField("blockUntil", event.target.value)}
                        className={INPUT_CLASS}
                      />
                    </FormField>
                  </>
                )}
              </div>

              {formError ? (
                <p role="alert" className="mt-4 rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-danger">
                  {formError}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:opacity-60"
                >
                  {submitting ? "Saving…" : "Save issue"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {!canManage && (
        <p className="max-w-prose text-sm text-ink-soft">
          Only managers and admins can see the full list of issues and update them.
        </p>
      )}

      {canManage && (
        <>
          {actionError && (
            <p role="alert" className="mb-4 rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-danger">
              {actionError}
            </p>
          )}

          {requests.loading && (
            <p role="status" className="text-sm text-ink-soft">
              Loading maintenance issues…
            </p>
          )}

          {!requests.loading && requests.error && (
            <div role="alert" className="rounded-xl border border-line bg-white p-6">
              <p className="text-sm text-danger">{requests.error}</p>
              <button
                type="button"
                onClick={requests.reload}
                className="mt-3 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
              >
                Try again
              </button>
            </div>
          )}

          {!requests.loading && !requests.error && (
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-night text-white">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Issue</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Room</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Severity</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Room blocked</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(requests.data ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">
                        No maintenance issues yet.
                      </td>
                    </tr>
                  ) : (
                    (requests.data ?? []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{item.title}</p>
                          {item.description ? (
                            <p className="mt-0.5 text-ink-soft">{item.description}</p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-ink-soft">{item.room?.roomNumber ?? "Common area"}</td>
                        <td className="px-4 py-3">
                          <Pill
                            text={SEVERITY_LABELS[item.severity]}
                            strong={item.severity === "HIGH" || item.severity === "CRITICAL"}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Pill text={STATUS_LABELS[item.status]} />
                        </td>
                        <td className="px-4 py-3 text-ink-soft">{describeBlock(item)}</td>
                        <td className="px-4 py-3">
                          {NEXT_ACTIONS[item.status].length === 0 ? (
                            <span className="text-ink-soft">—</span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {NEXT_ACTIONS[item.status].map((action) => (
                                <button
                                  key={action.to}
                                  type="button"
                                  disabled={busyId !== null}
                                  onClick={() => handleStatus(item, action.to)}
                                  className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-60"
                                >
                                  {busyId === item.id ? "Saving…" : action.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}