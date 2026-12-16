// All the maths here uses the parts of "YYYY-MM-DD", so the time zone can never move a date.

function toDate(iso: string): Date {
  return new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
}

// How many nights between two "YYYY-MM-DD" dates.
export function nightsBetween(from: string, to: string): number {
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  return Math.round((end - start) / 86_400_000);
}

export function describeNights(from: string, to: string): string {
  const nights = nightsBetween(from, to);
  return `${nights} night${nights === 1 ? "" : "s"}`;
}

// "Dec 3 to Dec 5, 2026". The year always appears on the last date (like a single date
// elsewhere in the app, "Dec 5, 2026") and on the first date only when the years differ.
export function formatStayRange(from: string, to: string): string {
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  const first = toDate(from).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" as const }),
  });
  const last = toDate(to).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${first} to ${last}`;
}