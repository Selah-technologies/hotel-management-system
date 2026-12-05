// Dates as "YYYY-MM-DD", using the browser's clock.
// The hotel's time zone and its reporting-day boundary are TO BE CONFIRMED WITH HOTEL.
export function daysFromTodayIso(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIso(): string {
  return daysFromTodayIso(0);
}