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

// "Dec 3 to Dec 5". The year is shown only for dates that are not in the current year.
// Uses the browser's clock; the hotel's time zone is TO BE CONFIRMED WITH HOTEL.
export function formatStayRange(from: string, to: string): string {
  const thisYear = new Date().getFullYear();
  const show = (iso: string): string => {
    const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
    if (Number(iso.slice(0, 4)) !== thisYear) options.year = "numeric";
    return toDate(iso).toLocaleDateString(undefined, options);
  };
  return `${show(from)} to ${show(to)}`;
}