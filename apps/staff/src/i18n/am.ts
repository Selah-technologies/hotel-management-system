import type { MessageKey } from "./en";

// DRAFT Amharic. TO BE CHECKED BY ABRAHAM, and the hotel's own wording is TO BE CONFIRMED WITH HOTEL.
// A name that is left out falls back to English. (At the end of the work we make it required.)
export const am: Partial<Record<MessageKey, string>> = {
  "nav.dashboard": "ዳሽቦርድ",
  "nav.reservations": "ቦታ ማስያዝ",
  "nav.stays": "መግባት / መውጣት",
  "nav.guests": "እንግዶች",
  "nav.rooms": "ክፍሎች",
  "nav.roomTypes": "የክፍል ዓይነቶች",
  "nav.housekeeping": "የክፍል ጽዳት",
  "nav.maintenance": "ጥገና",
  "nav.services": "አገልግሎቶች",
  "nav.invoices": "ደረሰኞች",
  "nav.reports": "ሪፖርቶች",
  "nav.users": "ተጠቃሚዎች",
  "nav.settings": "ቅንብሮች",
  "nav.audit": "የኦዲት መዝገብ",

  "navGroup.frontDesk": "መቀበያ",
  "navGroup.rooms": "ክፍሎች",
  "navGroup.money": "ገንዘብ",
  "navGroup.admin": "አስተዳደር",

  "layout.skipToContent": "ወደ ዋናው ይዘት ዝለል",
  "layout.menu": "ምናሌ",
  "layout.staff": "ሠራተኞች",
  "layout.signedInAs": "የገቡት እንደ",
  "layout.demoSignIn": "የሙከራ መግቢያ፣ የናሙና ውሂብ",
  "layout.demoRole": "የሙከራ ሚና",
  "layout.signOut": "ውጣ",
  "layout.footer": "የሠራተኞች ዳሽቦርድ",
  "layout.language": "ቋንቋ",

  "role.admin": "አስተዳዳሪ",
  "role.manager": "ሥራ አስኪያጅ",
  "role.receptionist": "እንግዳ ተቀባይ",
  "role.housekeeping": "የጽዳት ሠራተኛ",

  "roleSummary.admin": "ተጠቃሚዎች፣ ቅንብሮች እና የኦዲት መዝገብ",
  "roleSummary.manager": "ሪፖርቶች፣ ዋጋዎች እና ገንዘብ መመለስ",
  "roleSummary.receptionist": "ቦታ ማስያዝ፣ መግባት/መውጣት እና ክፍያዎች",
  "roleSummary.housekeeping": "የጽዳት ሥራዎች እና የችግር ሪፖርቶች",

  "login.title": "የሠራተኞች መግቢያ",
  "login.demoHeading": "የሙከራ ሁነታ፡ ሚና ይምረጡ",
  "login.demoNote": "የይለፍ ቃል አያስፈልግም። የናሙና ውሂብ ብቻ። እያንዳንዱ ሚና የተለያዩ ማያ ገጾችን ያያል።",
  "login.orEmail": "ወይም በኢሜይልዎ ይግቡ",
  "login.email": "ኢሜይል",
  "login.password": "የይለፍ ቃል",
  "login.signIn": "ግባ",
  "login.signingIn": "በመግባት ላይ…",
  "login.error": "የሆነ ችግር ተፈጥሯል። እንደገና ይሞክሩ።",
};