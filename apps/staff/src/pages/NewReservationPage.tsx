import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError } from "../api/client";
import { createReservation } from "../api/reservations";
import { listRooms } from "../api/rooms";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { daysFromTodayIso } from "../lib/today";
import type { CreateReservationInput } from "../types/reservations";
import NotAllowedPage from "./NotAllowedPage";

// Everything typed into the form is text, even the numbers. We convert on submit.
type FormValues = {
  guestName: string;
  phone: string;
  email: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  adults: string;
  children: string;
  specialRequests: string;
};
type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

// The order the fields appear on the screen. Used to focus the first mistake.
const FIELD_ORDER: FieldName[] = [
  "guestName",
  "phone",
  "email",
  "roomId",
  "checkInDate",
  "checkOutDate",
  "adults",
  "children",
  "specialRequests",
];

// Friendly checks only. The backend repeats every rule (BR-01, BR-04, capacity)
// because a user can bypass this screen with the browser's developer tools.
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.guestName.trim() === "") errors.guestName = "Enter the guest's full name.";
  if (values.email.trim() !== "" && !/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, for example name@example.com.";
  }
  if (values.roomId === "") errors.roomId = "Choose a room.";
  if (values.checkInDate === "") errors.checkInDate = "Choose a check-in date.";
  if (values.checkOutDate === "") {
    errors.checkOutDate = "Choose a check-out date.";
  } else if (values.checkInDate !== "" && values.checkOutDate <= values.checkInDate) {
    // "YYYY-MM-DD" text compares correctly in date order.
    errors.checkOutDate = "Check-out must be after check-in.";
  }
  const adults = Number(values.adults);
  if (!Number.isInteger(adults) || adults < 1) errors.adults = "Enter at least 1 adult.";
  const children = Number(values.children);
  if (!Number.isInteger(children) || children < 0) {
    errors.children = "Enter 0 or more children.";
  }
  return errors;
}

type FieldProps = {
  name: FieldName;
  label: string;
  error?: string | undefined;
  children: ReactNode;
};

// A label, the input passed in as children, and the error message under it.
function Field({ name, label, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={`field-${name}`} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {error ? (
        <p id={`field-${name}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const INPUT_CLASS =
  "block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ink";

export default function NewReservationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const rooms = useLoad(listRooms);

  const [values, setValues] = useState<FormValues>({
    guestName: "",
    phone: "",
    email: "",
    roomId: "",
    checkInDate: daysFromTodayIso(0),
    checkOutDate: daysFromTodayIso(1),
    adults: "1",
    children: "0",
    specialRequests: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Hooks are all called above. Only now may we return early.
  if (!hasAnyPermission(user, ["reservations.create"])) {
    return <NotAllowedPage />;
  }

  // Derived, not stored: after the first "Save" press the messages follow every keystroke,
  // so a message disappears the moment the mistake is fixed.
  const errors: FormErrors = submitted ? validate(values) : {};

  function setField(name: FieldName, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  // The attributes every input needs for the label and the error message to work with
  // keyboards and screen readers.
  function inputProps(name: FieldName) {
    return {
      id: `field-${name}`,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `field-${name}-error` : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values);
    const firstMistake = FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(`field-${firstMistake}`)?.focus();
      return; // nothing is sent while there is a mistake
    }

    // Turn the typed text into the shape the API expects.
    const input: CreateReservationInput = {
      guestName: values.guestName.trim(),
      phone: values.phone.trim() || undefined,
      email: values.email.trim() || undefined,
      roomId: values.roomId,
      checkInDate: values.checkInDate,
      checkOutDate: values.checkOutDate,
      adults: Number(values.adults),
      children: Number(values.children),
      specialRequests: values.specialRequests.trim() || undefined,
    };

    setSubmitting(true);
    try {
      const created = await createReservation(input);
      navigate(`/reservations/${created.id}`);
    } catch (err) {
      // For example the server saying the room is already booked.
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="New reservation"
        description="For a walk-in or phone booking. The system checks the room is free when you save."
      />
      <SampleDataNotice />

      {rooms.loading && (
        <p role="status" className="text-sm text-ink-soft">
          Loading rooms…
        </p>
      )}

      {!rooms.loading && rooms.error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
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
          className="max-w-2xl rounded-xl border border-line bg-white p-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Field name="guestName" label="Guest full name" error={errors.guestName}>
                <input
                  {...inputProps("guestName")}
                  type="text"
                  autoComplete="off"
                  value={values.guestName}
                  onChange={(event) => setField("guestName", event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
            <Field name="phone" label="Phone (optional)" error={errors.phone}>
              <input
                {...inputProps("phone")}
                type="tel"
                autoComplete="off"
                value={values.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field name="email" label="Email (optional)" error={errors.email}>
              <input
                {...inputProps("email")}
                type="email"
                autoComplete="off"
                value={values.email}
                onChange={(event) => setField("email", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <div className="md:col-span-2">
              <Field name="roomId" label="Room" error={errors.roomId}>
                <select
                  {...inputProps("roomId")}
                  value={values.roomId}
                  onChange={(event) => setField("roomId", event.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">Choose a room</option>
                  {(rooms.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.roomNumber}, {item.roomType.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field name="checkInDate" label="Check-in date" error={errors.checkInDate}>
              <input
                {...inputProps("checkInDate")}
                type="date"
                value={values.checkInDate}
                onChange={(event) => setField("checkInDate", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field name="checkOutDate" label="Check-out date" error={errors.checkOutDate}>
              <input
                {...inputProps("checkOutDate")}
                type="date"
                value={values.checkOutDate}
                onChange={(event) => setField("checkOutDate", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field name="adults" label="Adults" error={errors.adults}>
              <input
                {...inputProps("adults")}
                type="number"
                min={1}
                value={values.adults}
                onChange={(event) => setField("adults", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field name="children" label="Children" error={errors.children}>
              <input
                {...inputProps("children")}
                type="number"
                min={0}
                value={values.children}
                onChange={(event) => setField("children", event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <div className="md:col-span-2">
              <Field name="specialRequests" label="Special requests (optional)" error={errors.specialRequests}>
                <textarea
                  {...inputProps("specialRequests")}
                  rows={3}
                  value={values.specialRequests}
                  onChange={(event) => setField("specialRequests", event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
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
              {submitting ? "Saving…" : "Save reservation"}
            </button>
            <Link
              to="/reservations"
              className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-ink"
            >
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}