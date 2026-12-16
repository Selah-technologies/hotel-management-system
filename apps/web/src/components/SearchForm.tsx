import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { addDays, searchUrl, todayISO, validateStay, type StayErrors, type StayInput } from "../lib/dates";
import { Button } from "./Button";
import { FormField } from "./FormField";

// The search card from the Home wireframe: Check-in, Check-out, Guests, Search.
// It only checks the obvious mistakes. The API decides what is really available.
export function SearchForm({ initial, compact = false }: { initial?: StayInput; compact?: boolean }) {
  const navigate = useNavigate();
  const [values, setValues] = useState<StayInput>(
    initial ?? { checkIn: addDays(todayISO(), 1), checkOut: addDays(todayISO(), 3), adults: "2" },
  );
  const [errors, setErrors] = useState<StayErrors>({});

  function set<K extends keyof StayInput>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validateStay(values);
    setErrors(found);
    if (Object.keys(found).length === 0) navigate(searchUrl(values));
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Search available rooms"
      className={`grid gap-4 rounded-xl bg-white p-5 shadow-lg shadow-black/5 ring-1 ring-line ${
        compact ? "sm:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-4"
      } items-start`}
    >
      <FormField
        id="checkIn"
        label="Check-in"
        type="date"
        min={todayISO()}
        value={values.checkIn}
        error={errors.checkIn}
        onChange={(e) => set("checkIn", e.target.value)}
      />
      <FormField
        id="checkOut"
        label="Check-out"
        type="date"
        min={values.checkIn || todayISO()}
        value={values.checkOut}
        error={errors.checkOut}
        onChange={(e) => set("checkOut", e.target.value)}
      />
      <FormField
        id="adults"
        label="Guests"
        type="number"
        min={1}
        max={10}
        inputMode="numeric"
        value={values.adults}
        error={errors.adults}
        onChange={(e) => set("adults", e.target.value)}
      />
      <div className="sm:pt-6">
        <Button type="submit" variant="accent" className="w-full">
          Search
        </Button>
      </div>
    </form>
  );
}
