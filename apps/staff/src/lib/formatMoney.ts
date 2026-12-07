// 1500 becomes "1,500.00". No currency sign: the hotel's currency is set in Settings
// (TO BE CONFIRMED WITH HOTEL). The backend calculates money; the screen only displays it.
export function formatMoney(amount: number): string {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// True for money typed as text: digits, and at most 2 decimals ("120", "120.5", "120.50").
// Checked as text so a floating-point number never decides.
export function isMoneyText(text: string): boolean {
  return /^\d+(\.\d{1,2})?$/.test(text.trim());
}