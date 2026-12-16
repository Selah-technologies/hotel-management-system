export function describeGuests(adults: number, children: number): string {
  const adultText = `${adults} adult${adults === 1 ? "" : "s"}`;
  if (children === 0) return adultText;
  return `${adultText}, ${children} child${children === 1 ? "" : "ren"}`;
}