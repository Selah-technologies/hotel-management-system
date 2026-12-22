// While the other team members' parts are unfinished, the web app shows sample data.
// At integration time: set this to false, then check each API response against the types in src/types/.
export const USE_SAMPLE_DATA = true;

// The hotel's name lives here only. Change it here and every screen follows.
// It is the same name the staff app uses. The real spelling is TO BE CONFIRMED WITH HOTEL.
export const HOTEL_NAME = "Marsilen International Hotel";
export const HOTEL_SHORT_NAME = "Marsilen";

// The currency code, for example "USD". TO BE CONFIRMED WITH HOTEL (handbook, Appendix A).
export const CURRENCY_CODE: string | null = "ETB"; // Assumed for the payment proposal; the hotel must confirm.

// Handbook Chapter 20: the minimum password length is 10. The API decides; this is early feedback only.
export const MIN_PASSWORD_LENGTH = 10;

// The hotel's cancellation policy text. TO BE CONFIRMED WITH HOTEL (handbook, workflow 3).
// While it is null, the screens say the policy will be shown once it is confirmed.
export const CANCELLATION_POLICY_TEXT: string | null = null;

// Photos. Put the files in apps/web/public/images/ (see the README there), then set LOCAL_PHOTOS = true.
// While it is false, the site shows designed placeholders and makes no image requests.
// Real photos are TO BE CONFIRMED WITH HOTEL (the hotel's own photos are best).
export const LOCAL_PHOTOS = false;
export const HERO_IMAGE_URL: string | null = LOCAL_PHOTOS ? "/images/hero.jpg" : null;
export const ROOM_PHOTOS: Record<string, string> = LOCAL_PHOTOS
  ? {
      "rt-standard": "/images/rooms/standard.jpg",
      "rt-deluxe": "/images/rooms/deluxe.jpg",
      "rt-suite": "/images/rooms/suite.jpg",
    }
  : {};

// Online payment with Telebirr and CBE Birr.
// DECISION D-05 in the handbook says "no online payment". This switch exists so the team can decide.
// While false, booking ends at the confirmation page and no payment screen is shown.
// The real payment needs merchant accounts and Member 2's backend (docs/payments-contract.md).
export const ONLINE_PAYMENT_ENABLED = true;

// Shown in the footer and on the Contact page. All TO BE CONFIRMED WITH HOTEL.
// An item that is null is simply not shown.
export const CONTACT: {
  address: string | null;
  phone: string | null;
  email: string | null;
  mapUrl: string | null;
} = {
  address: null,
  phone: null,
  email: null,
  mapUrl: null,
};

// While false, the Facilities page shows its examples with a "to be confirmed" note,
// exactly like the handbook wireframe ("* examples only - TO BE CONFIRMED WITH HOTEL").
export const CONTENT_CONFIRMED = false;
