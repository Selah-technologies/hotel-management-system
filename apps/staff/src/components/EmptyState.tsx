import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string; // what is missing, for example "No guests yet."
  hint?: string | undefined; // one helpful sentence
  children?: ReactNode; // an optional button that fixes the problem
};

// The look of every empty list, so an empty screen reads as part of the design.
export default function EmptyState({ title, hint, children }: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-sm text-center">
      <span
        aria-hidden="true"
        className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-sidebar text-ink-soft"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 13l2.5-7h11L20 13M4 13v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5M4 13h4l1 2h6l1-2h4" />
        </svg>
      </span>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {hint ? <p className="mt-1 text-sm text-ink-soft">{hint}</p> : null}
      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
}
