import type { ReactNode } from "react";

// Simple line icons, drawn in a 24 by 24 box. They use the current text colour,
// so they turn white on the active menu item by themselves.
// The key is the menu item's address, so navigation.ts does not need to change.
const ICONS: Record<string, ReactNode> = {
  "/dashboard": (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  "/reservations": (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
    "/stays": <path d="M4 12h12M12 8l4 4-4 4M20 5v14" />,
    "/services": <path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 8V6M10 6h4" />,
  "/room-types": (
    <>
      <path d="M3 12V4h8l10 10-8 8L3 12z" />
      <circle cx="7.5" cy="8.5" r="1" />
    </>
  ),
    "/invoices": (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  "/guests": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  "/rooms": (
    <>
      <rect x="6" y="3" width="12" height="18" rx="1" />
      <circle cx="15" cy="12" r="1" />
    </>
  ),
  "/housekeeping": (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 12l2 2 4-4" />
    </>
  ),
  "/maintenance": (
    <>
      <path d="M12 3 2 21h20L12 3z" />
      <path d="M12 10v5M12 18v.5" />
    </>
  ),
  "/reports": <path d="M5 21V10M12 21V4M19 21v-8" />,
  "/users": (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 15c3 0 6 1.5 6 4.5" />
    </>
  ),
  "/settings": (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
      <circle cx="9" cy="7" r="2" />
      <circle cx="15" cy="12" r="2" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  "/audit": (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
};

export default function NavIcon({ to }: { to: string }) {
  const icon = ICONS[to];
  if (!icon) return null;
  return (
    <svg
      aria-hidden="true" // decorative: the text beside it already says what the item is
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
}