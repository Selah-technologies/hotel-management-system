import { useEffect, useState } from "react";
import type { ReactNode } from "react";

type NoticeProps = {
  children: ReactNode;
  className?: string;
};

// The message after something was saved. It slides in, stays for a few seconds, then goes away.
// role="status" makes screen readers read it out without stealing the focus.
export default function Notice({ children, className = "mb-4" }: NoticeProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 9000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <p
      role="status"
      className={`${className} animate-rise flex items-start gap-2.5 rounded-lg border border-brand/25 border-l-4 border-l-brand bg-brand/5 px-4 py-3 text-sm text-ink`}
    >
      <svg
        viewBox="0 0 24 24"
        className="mt-0.5 size-4 shrink-0 text-brand"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
