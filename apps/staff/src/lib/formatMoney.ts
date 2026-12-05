// 1500 becomes "1,500.00". No currency sign: the hotel's currency is set in Settings
// (TO BE CONFIRMED WITH HOTEL). The backend calculates money; the screen only displays it.
export function formatMoney(amount: number): string {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}