import type { ReactNode } from "react";

export const INPUT_CLASS =
  "block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand";

// The attributes an input needs so its label and error message work for keyboards and screen readers.
export function fieldProps(id: string, error?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

type FormFieldProps = {
  id: string;
  label: string;
  error?: string | undefined;
  children: ReactNode; // the input itself
};

export default function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}