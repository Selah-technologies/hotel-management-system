import { CURRENCY_CODE } from "../config";

// Shows an amount exactly as the API sent it. No arithmetic happens in the web app:
// the backend calculates every price (handbook, Chapter 22).
export function formatMoney(amount: number | string): string {
  const n = Number(amount);
  if (Number.isNaN(n)) return String(amount);
  if (!CURRENCY_CODE) {
    return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: CURRENCY_CODE }).format(n);
  } catch {
    return `${n.toFixed(2)} ${CURRENCY_CODE}`;
  }
}
