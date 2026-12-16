import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { ApiError } from "../api/client";
import { createReservation } from "../api/reservations";
import { listRooms } from "../api/rooms";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Button, { ButtonLink } from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import { daysFromTodayIso } from "../lib/today";
import type { CreateReservationInput } from "../types/reservations";
import NotAllowedPage from "./NotAllowedPage";
import LoadingState from "../components/LoadingState";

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

// Every input on this screen has an id like "res-guestName".
const idOf = (name: FieldName) => `res-${name}`;

// Friendly checks only. The backend repeats every rule (BR-01, BR-02, BR-04, capacity)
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values);
    const firstMistake = FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(idOf(firstMistake))?.focus();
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
        <LoadingState label="Loading rooms…" />
      )}

      {!rooms.loading && rooms.error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{rooms.error}</p>
          <Button className="mt-3" onClick={rooms.reload}>
            Try again
          </Button>
        </div>
      )}

      {!rooms.loading && !rooms.error && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="max-w-2xl rounded-xl border border-line border-t-4 border-t-brand bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <FormField id={idOf("guestName")} label="Guest full name" error={errors.guestName}>
                <input
                  {...fieldProps(idOf("guestName"), errors.guestName)}
                  type="text"
                  autoComplete="off"
                  value={values.guestName}
                  onChange={(event) => setField("guestName", event.target.value)}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
            <FormField id={idOf("phone")} label="Phone (optional)" error={errors.phone}>
              <input
                {...fieldProps(idOf("phone"), errors.phone)}
                type="tel"
                autoComplete="off"
                value={values.phone}
                onChange={(event) => setField("phone", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id={idOf("email")} label="Email (optional)" error={errors.email}>
              <input
                {...fieldProps(idOf("email"), errors.email)}
                type="email"
                autoComplete="off"
                value={values.email}
                onChange={(event) => setField("email", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <div className="md:col-span-2">
              <FormField id={idOf("roomId")} label="Room" error={errors.roomId}>
                <select
                  {...fieldProps(idOf("roomId"), errors.roomId)}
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
              </FormField>
            </div>
            <FormField id={idOf("checkInDate")} label="Check-in date" error={errors.checkInDate}>
              <input
                {...fieldProps(idOf("checkInDate"), errors.checkInDate)}
                type="date"
                value={values.checkInDate}
                onChange={(event) => setField("checkInDate", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id={idOf("checkOutDate")} label="Check-out date" error={errors.checkOutDate}>
              <input
                {...fieldProps(idOf("checkOutDate"), errors.checkOutDate)}
                type="date"
                value={values.checkOutDate}
                onChange={(event) => setField("checkOutDate", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id={idOf("adults")} label="Adults" error={errors.adults}>
              <input
                {...fieldProps(idOf("adults"), errors.adults)}
                type="number"
                min={1}
                value={values.adults}
                onChange={(event) => setField("adults", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <FormField id={idOf("children")} label="Children" error={errors.children}>
              <input
                {...fieldProps(idOf("children"), errors.children)}
                type="number"
                min={0}
                value={values.children}
                onChange={(event) => setField("children", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
            <div className="md:col-span-2">
              <FormField
                id={idOf("specialRequests")}
                label="Special requests (optional)"
                error={errors.specialRequests}
              >
                <textarea
                  {...fieldProps(idOf("specialRequests"), errors.specialRequests)}
                  rows={3}
                  value={values.specialRequests}
                  onChange={(event) => setField("specialRequests", event.target.value)}
                  className={INPUT_CLASS}
                />
              </FormField>
            </div>
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger"
            >
              {formError}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save reservation"}
            </Button>
            <ButtonLink to="/reservations" variant="secondary">
              Cancel
            </ButtonLink>
          </div>
        </form>
      )}
    </div>
  );
}