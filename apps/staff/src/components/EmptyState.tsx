import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string; // what is missing, for example "No guests yet."
  hint?: string | undefined; // one helpful sentence
  children?: ReactNode; // an optional button that fixes the problem
};

// The look of every empty list, so an empty screen reads as part of the design.
export default function EmptyState({ title, hint, children }: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-sm">
      <p className="text-sm font-semibold text-ink">{title}</p>
      {hint ? <p className="mt-1 text-sm text-ink-soft">{hint}</p> : null}
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}