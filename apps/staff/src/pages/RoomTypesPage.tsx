import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { createRoomType, listRoomTypes, updateRoomType, updateRoomTypeRate } from "../api/roomTypes";
import { listRooms } from "../api/rooms";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { describeGuests } from "../lib/describeGuests";
import { formatMoney } from "../lib/formatMoney";
import type { RoomType } from "../types/roomTypes";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

// Which form is open: none, a new room type, or one row's edit or rate form.
type Editor = { kind: "new" } | { kind: "edit"; id: string } | { kind: "rate"; id: string } | null;

// A money amount typed as text: digits, and at most 2 decimals. Checked as text so a
// floating-point number never decides.
const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;

type TypeValues = {
  name: string;
  baseRate: string;
  maxAdults: string;
  maxChildren: string;
  bedConfiguration: string;
  description: string;
  isActive: boolean;
};
type TypeField = "name" | "baseRate" | "maxAdults" | "maxChildren";
type TypeErrors = Partial<Record<TypeField, string>>;
const TYPE_FIELD_ORDER: TypeField[] = ["name", "baseRate", "maxAdults", "maxChildren"];

function validateType(values: TypeValues, isNew: boolean): TypeErrors {
  const errors: TypeErrors = {};
  if (isNew && values.name.trim() === "") errors.name = "Enter a name for the room type.";
  if (isNew && !MONEY_PATTERN.test(values.baseRate.trim())) {
    errors.baseRate = "Enter the rate per night, for example 120 or 120.50.";
  }
  const adults = Number(values.maxAdults);
  if (!Number.isInteger(adults) || adults < 1) errors.maxAdults = "Enter at least 1 adult.";
  const children = Number(values.maxChildren);
  if (!Number.isInteger(children) || children < 0) errors.maxChildren = "Enter 0 or more children.";
  return errors;
}

type TypeFormProps = {
  initial: RoomType | null; // empty means a new room type
  onDone: (message: string) => void;
  onCancel: () => void;
};

// Add a room type, or edit one (the name and the rate are not edited here).
function RoomTypeForm({ initial, onDone, onCancel }: TypeFormProps) {
  const isNew = initial === null;
  const [values, setValues] = useState<TypeValues>({
    name: initial?.name ?? "",
    baseRate: "",
    maxAdults: String(initial?.maxAdults ?? 2),
    maxChildren: String(initial?.maxChildren ?? 0),
    bedConfiguration: initial?.bedConfiguration ?? "",
    description: initial?.description ?? "",
    isActive: initial?.isActive ?? true,
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const errors: TypeErrors = submitted ? validateType(values, isNew) : {};

  function setField<K extends keyof TypeValues>(name: K, value: TypeValues[K]) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validateType(values, isNew);
    const firstMistake = TYPE_FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(`rt-${firstMistake}`)?.focus();
      return;
    }

    const shared = {
      maxAdults: Number(values.maxAdults),
      maxChildren: Number(values.maxChildren),
      description: values.description.trim() || null,
      bedConfiguration: values.bedConfiguration.trim() || null,
    };

    setSubmitting(true);
    try {
      if (initial) {
        const updated = await updateRoomType(initial.id, { ...shared, isActive: values.isActive });
        onDone(`Saved ${updated.name}.`);
      } else {
        const created = await createRoomType({
          ...shared,
          name: values.name.trim(),
          baseRate: Number(values.baseRate),
        });
        onDone(`Added ${created.name}.`);
      }
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]">
      <h2 className="mb-4 font-display text-xl font-semibold text-ink">
        {isNew ? "New room type" : `Edit ${initial.name}`}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        {isNew && (
          <>
            <FormField id="rt-name" label="Name" error={errors.name}>
              <input
                {...fieldProps("rt-name", errors.name)}
                type="text"
                autoComplete="off"
                autoFocus
                value={values.name}
                onChange={(event) => setField("name", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id="rt-baseRate" label="Rate per night" error={errors.baseRate}>
              <input
                {...fieldProps("rt-baseRate", errors.baseRate)}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={values.baseRate}
                onChange={(event) => setField("baseRate", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
          </>
        )}
        <FormField id="rt-maxAdults" label="Most adults" error={errors.maxAdults}>
          <input
            {...fieldProps("rt-maxAdults", errors.maxAdults)}
            type="number"
            min={1}
            value={values.maxAdults}
            onChange={(event) => setField("maxAdults", event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="rt-maxChildren" label="Most children" error={errors.maxChildren}>
          <input
            {...fieldProps("rt-maxChildren", errors.maxChildren)}
            type="number"
            min={0}
            value={values.maxChildren}
            onChange={(event) => setField("maxChildren", event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <div className="md:col-span-2">
          <FormField id="rt-bed" label="Beds (optional)">
            <input
              {...fieldProps("rt-bed")}
              type="text"
              autoComplete="off"
              value={values.bedConfiguration}
              onChange={(event) => setField("bedConfiguration", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
        <div className="md:col-span-2">
          <FormField id="rt-description" label="Description (optional)">
            <textarea
              {...fieldProps("rt-description")}
              rows={3}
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
              Active (can be booked)
            </label>
          </div>
        )}
      </div>

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save room type"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type RateFormProps = {
  roomType: RoomType;
  onDone: (message: string) => void;
  onCancel: () => void;
};

// Only the rate. A separate form, because it has its own permission (rates.manage).
function RateForm({ roomType, onDone, onCancel }: RateFormProps) {
  const [rate, setRate] = useState(String(roomType.baseRate));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const error =
    submitted && !MONEY_PATTERN.test(rate.trim()) ? "Enter the rate per night, for example 120 or 120.50." : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (!MONEY_PATTERN.test(rate.trim())) {
      document.getElementById("rate-input")?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const updated = await updateRoomTypeRate(roomType.id, Number(rate));
      onDone(`The rate for ${updated.name} is now ${formatMoney(updated.baseRate)} per night.`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-md rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]">
      <h2 className="mb-1 font-display text-xl font-semibold text-ink">Change rate for {roomType.name}</h2>
      <p className="mb-4 text-sm text-ink-soft">
        Now {formatMoney(roomType.baseRate)} per night. Existing reservations keep the price they were booked at.
      </p>
      <FormField id="rate-input" label="New rate per night" error={error}>
        <input
          {...fieldProps("rate-input", error)}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          className={INPUT_CLASS}
        />
      </FormField>
      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save rate"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default function RoomTypesPage() {
  const { user } = useAuth();
  const types = useLoad(listRoomTypes);
  const rooms = useLoad(listRooms);
  const [editor, setEditor] = useState<Editor>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Convenience only: the backend decides who may do each of these.
  const canManage = hasAnyPermission(user, ["rooms.manage"]);
  const canRate = hasAnyPermission(user, ["rates.manage"]);

  const loading = types.loading || rooms.loading;
  const error = types.error ?? rooms.error;
  const list = types.data ?? [];

  // Worked out on every render: which row's form is open, and how many rooms each type has.
  const editedId = editor !== null && editor.kind !== "new" ? editor.id : null;
  const edited = editedId === null ? undefined : list.find((item) => item.id === editedId);
  const roomCount = (name: string) => (rooms.data ?? []).filter((room) => room.roomType.name === name).length;

  function finish(message: string) {
    setEditor(null);
    setNotice(message);
    types.reload();
  }

  function reloadAll() {
    types.reload();
    rooms.reload();
  }

  return (
    <div>
      <PageHeader
        title="Room types"
        description="Rates, guest capacity and beds for each type of room."
        actions={
          canManage && editor === null ? (
            <Button
              onClick={() => {
                setNotice(null);
                setEditor({ kind: "new" });
              }}
            >
              Add room type
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && (
        <Notice>{notice}</Notice>
      )}

      {editor?.kind === "new" && (
        <RoomTypeForm key="new" initial={null} onDone={finish} onCancel={() => setEditor(null)} />
      )}
      {editor?.kind === "edit" && edited && (
        <RoomTypeForm key={edited.id} initial={edited} onDone={finish} onCancel={() => setEditor(null)} />
      )}
      {editor?.kind === "rate" && edited && (
        <RateForm key={edited.id} roomType={edited} onDone={finish} onCancel={() => setEditor(null)} />
      )}

      {loading && (
        <LoadingState label="Loading room types…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reloadAll}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <div className={TABLE_WRAP}>
          <table className={TABLE}>
            <thead className={THEAD}>
              <tr>
                <th scope="col" className={TH}>Type</th>
                <th scope="col" className={TH}>Rate per night</th>
                <th scope="col" className={TH}>Guests</th>
                <th scope="col" className={TH}>Beds</th>
                <th scope="col" className={TH}>Rooms</th>
                <th scope="col" className={TH}>Status</th>
                <th scope="col" className={TH}>Actions</th>
              </tr>
            </thead>
            <tbody className={TBODY}>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-ink-soft">
                   <EmptyState title="No room types yet." hint="Room types and their rates appear here." />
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
                      {formatMoney(item.baseRate)}
                    </td>
                    <td className={`${TD} text-ink-soft`}>
                      Up to {describeGuests(item.maxAdults, item.maxChildren)}
                    </td>
                    <td className={`${TD} text-ink-soft`}>{item.bedConfiguration ?? "—"}</td>
                    <td className={`${TD} tabular-nums text-ink-soft`}>{roomCount(item.name)}</td>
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
                        {canRate && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setNotice(null);
                              setEditor({ kind: "rate", id: item.id });
                            }}
                          >
                            Change rate
                          </Button>
                        )}
                        {canManage && (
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
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}