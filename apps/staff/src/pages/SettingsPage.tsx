import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../api/client";
import { getSettings, updateSettings } from "../api/settings";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { useLoad } from "../hooks/useLoad";
import type { HotelSettings } from "../types/settings";
import LoadingState from "../components/LoadingState";
import Notice from "../components/Notice";

// Everything typed into the form is text, even the numbers. We convert on save.
type FormValues = {
  hotelName: string;
  timezone: string;
  currency: string;
  checkInTime: string;
  checkOutTime: string;
  freeCancellationHours: string;
  taxRatePercent: string;
};
type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

// The order the fields appear on the screen. Used to focus the first mistake.
const FIELD_ORDER: FieldName[] = [
  "hotelName",
  "timezone",
  "currency",
  "checkInTime",
  "checkOutTime",
  "freeCancellationHours",
  "taxRatePercent",
];

const idOf = (name: FieldName) => `settings-${name}`;

// From the saved settings to the text shown in the inputs. An empty value becomes "".
function toValues(settings: HotelSettings): FormValues {
  return {
    hotelName: settings.hotelName,
    timezone: settings.timezone,
    currency: settings.currency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
    freeCancellationHours: settings.freeCancellationHours === null ? "" : String(settings.freeCancellationHours),
    taxRatePercent: settings.taxRatePercent === null ? "" : String(settings.taxRatePercent),
  };
}

// From the typed text to the shape the API expects. Only called after validate() found no mistakes.
function toSettings(values: FormValues): HotelSettings {
  return {
    hotelName: values.hotelName.trim(),
    timezone: values.timezone.trim(),
    currency: values.currency.trim().toUpperCase(),
    checkInTime: values.checkInTime,
    checkOutTime: values.checkOutTime,
    freeCancellationHours: values.freeCancellationHours.trim() === "" ? null : Number(values.freeCancellationHours),
    taxRatePercent: values.taxRatePercent.trim() === "" ? null : Number(values.taxRatePercent),
  };
}

// True when the browser knows this time zone name (it throws an error for an unknown one).
function isKnownTimeZone(name: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: name });
    return true;
  } catch {
    return false;
  }
}

// Friendly checks only. The backend repeats them.
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.hotelName.trim() === "") errors.hotelName = "Enter the hotel name.";
  if (values.timezone.trim() === "") {
    errors.timezone = "Enter the hotel's time zone, for example Africa/Addis_Ababa.";
  } else if (!isKnownTimeZone(values.timezone.trim())) {
    errors.timezone = "This time zone name is not known. Use a name like Africa/Addis_Ababa.";
  }
  if (!/^[A-Za-z]{3}$/.test(values.currency.trim())) {
    errors.currency = "Enter a 3-letter currency code, for example ETB.";
  }
  if (values.checkInTime === "") errors.checkInTime = "Choose the check-in time.";
  if (values.checkOutTime === "") errors.checkOutTime = "Choose the check-out time.";
  if (values.freeCancellationHours.trim() !== "") {
    const hours = Number(values.freeCancellationHours);
    if (!Number.isInteger(hours) || hours < 0) {
      errors.freeCancellationHours = "Enter a whole number of hours, 0 or more, or leave it empty.";
    }
  }
  if (values.taxRatePercent.trim() !== "") {
    const rate = Number(values.taxRatePercent);
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      errors.taxRatePercent = "Enter a percentage from 0 to 100, or leave it empty.";
    }
  }
  return errors;
}

const sameValues = (a: FormValues, b: FormValues) => FIELD_ORDER.every((name) => a[name] === b[name]);

// The form only exists once the saved settings are loaded, so its first values are the saved ones.
function SettingsForm({ initial }: { initial: HotelSettings }) {
  const [saved, setSaved] = useState<HotelSettings>(initial);
  const [values, setValues] = useState<FormValues>(() => toValues(initial));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Derived, not stored: whether anything differs from what is saved.
  const changed = !sameValues(values, toValues(saved));
  const errors: FormErrors = submitted ? validate(values) : {};

  function setField(name: FieldName, value: string) {
    setNotice(null);
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function undoChanges() {
    setValues(toValues(saved));
    setSubmitted(false);
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);
    setNotice(null);

    const found = validate(values);
    const firstMistake = FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(idOf(firstMistake))?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const updated = await updateSettings(toSettings(values));
      setSaved(updated);
      setValues(toValues(updated));
      setSubmitted(false);
      setNotice("Settings saved.");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // One white card per topic, so the page reads as three short forms instead of one long one.
  const section = "rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)]";

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-4">
      <section aria-labelledby="settings-hotel" className={section}>
        <h2 id="settings-hotel" className="font-display text-xl font-semibold text-ink">
          Hotel
        </h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">The name and the time zone the hotel works in.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <FormField id={idOf("hotelName")} label="Hotel name" error={errors.hotelName}>
              <input
                {...fieldProps(idOf("hotelName"), errors.hotelName)}
                type="text"
                autoComplete="off"
                value={values.hotelName}
                onChange={(event) => setField("hotelName", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>
          <FormField id={idOf("timezone")} label="Time zone" error={errors.timezone}>
            <input
              {...fieldProps(idOf("timezone"), errors.timezone)}
              type="text"
              autoComplete="off"
              value={values.timezone}
              onChange={(event) => setField("timezone", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      </section>

      <section aria-labelledby="settings-times" className={section}>
        <h2 id="settings-times" className="font-display text-xl font-semibold text-ink">
          Check-in and check-out
        </h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">The usual times guests arrive and leave.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id={idOf("checkInTime")} label="Check-in time" error={errors.checkInTime}>
            <input
              {...fieldProps(idOf("checkInTime"), errors.checkInTime)}
              type="time"
              value={values.checkInTime}
              onChange={(event) => setField("checkInTime", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField id={idOf("checkOutTime")} label="Check-out time" error={errors.checkOutTime}>
            <input
              {...fieldProps(idOf("checkOutTime"), errors.checkOutTime)}
              type="time"
              value={values.checkOutTime}
              onChange={(event) => setField("checkOutTime", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      </section>

      <section aria-labelledby="settings-money" className={section}>
        <h2 id="settings-money" className="font-display text-xl font-semibold text-ink">
          Money and cancellation
        </h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">Values the billing and cancellation rules read.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField id={idOf("currency")} label="Currency code" error={errors.currency}>
            <input
              {...fieldProps(idOf("currency"), errors.currency)}
              type="text"
              autoComplete="off"
              maxLength={3}
              value={values.currency}
              onChange={(event) => setField("currency", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
          <FormField id={idOf("taxRatePercent")} label="Tax rate in percent (optional)" error={errors.taxRatePercent}>
            <input
              {...fieldProps(idOf("taxRatePercent"), errors.taxRatePercent)}
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={values.taxRatePercent}
              onChange={(event) => setField("taxRatePercent", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
          <div className="md:col-span-2">
            <FormField
              id={idOf("freeCancellationHours")}
              label="Free cancellation until (hours before arrival, optional)"
              error={errors.freeCancellationHours}
            >
              <input
                {...fieldProps(idOf("freeCancellationHours"), errors.freeCancellationHours)}
                type="number"
                min={0}
                value={values.freeCancellationHours}
                onChange={(event) => setField("freeCancellationHours", event.target.value)}
                className={INPUT_CLASS}
              />
            </FormField>
          </div>
        </div>
      </section>

      {formError ? (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}
      {notice ? <Notice className="">{notice}</Notice> : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting || !changed}>
          {submitting ? "Saving…" : "Save settings"}
        </Button>
        <Button variant="secondary" disabled={submitting || !changed} onClick={undoChanges}>
          Undo changes
        </Button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { data, loading, error, reload } = useLoad(getSettings);

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Hotel times and policy values. The system reads them, so no code change is needed."
      />
      <SampleDataNotice />

      {loading && (
        <LoadingState label="Loading settings…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && data && <SettingsForm initial={data} />}
    </div>
  );
}