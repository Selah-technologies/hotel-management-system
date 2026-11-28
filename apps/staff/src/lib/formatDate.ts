// Dates without a time of day (like a check-in date) arrive as "YYYY-MM-DD".
// new Date("2026-12-03") treats that as midnight UTC, which can show the previous day
// in some time zones. Building the date from its parts avoids that.
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}