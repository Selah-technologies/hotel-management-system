// Dates from the API are "YYYY-MM-DD" with no time of day. We build the date from its parts,
// so the browser's time zone can never move it to the day before or after.
function fromISO(iso: string): Date | null {
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
}

// "Fri, 12 Jun 2026"
export function formatDate(iso: string): string {
  const d = fromISO(iso);
  return d
    ? d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : iso;
}

// "12 Jun", as in the availability wireframe
export function formatShortDate(iso: string): string {
  const d = fromISO(iso);
  return d ? d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) : iso;
}
