// "2026-12-04T08:30:00Z" becomes "Dec 4, 2026, 11:30 AM" in the browser's own time zone.
// TO BE CONFIRMED WITH HOTEL: show the hotel's time zone (from Settings) instead.
export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}