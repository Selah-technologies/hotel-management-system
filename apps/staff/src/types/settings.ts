// Shape ASSUMED from the handbook's HotelSettings model (one row for the whole hotel).
// TO BE CONFIRMED WITH MEMBER 2 for the real GET /api/staff/settings response
// (for example, the backend may send the tax rate as text instead of a number).
export type HotelSettings = {
  hotelName: string;
  timezone: string; // a time zone name such as "Africa/Addis_Ababa". TO BE CONFIRMED WITH HOTEL
  currency: string; // a 3-letter code. TO BE CONFIRMED WITH HOTEL
  checkInTime: string; // "14:00"
  checkOutTime: string; // "12:00"
  freeCancellationHours: number | null; // empty until the hotel decides
  taxRatePercent: number | null; // empty until the hotel decides
};