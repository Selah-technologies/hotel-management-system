// While the other team members' parts are unfinished, the web app shows sample data.
// At integration time: set this to false, then check each API response against the types in src/types/.
export const USE_SAMPLE_DATA = true;

// The hotel's name lives here only. Change it here and every screen follows.
// It is the same name the staff app uses. The real spelling is TO BE CONFIRMED WITH HOTEL.
export const HOTEL_NAME = "Marsilen International Hotel";
export const HOTEL_SHORT_NAME = "Marsilen";

// The currency code, for example "USD". TO BE CONFIRMED WITH HOTEL (handbook, Appendix A).
// While it is null, prices are shown as plain numbers with no currency symbol.
export const CURRENCY_CODE: string | null = null;

// Handbook Chapter 20: the minimum password length is 10. The API decides; this is early feedback only.
export const MIN_PASSWORD_LENGTH = 10;

// The hotel's cancellation policy text. TO BE CONFIRMED WITH HOTEL (handbook, workflow 3).
// While it is null, the screens say the policy will be shown once it is confirmed.
export const CANCELLATION_POLICY_TEXT: string | null = null;

// The hero photo on the home page. TO BE CONFIRMED WITH HOTEL (handbook, Appendix A: photos).
export const HERO_IMAGE_URL: string | null = null;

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
