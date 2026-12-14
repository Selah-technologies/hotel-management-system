// Every text the app shows has a name. English is the source of truth.
// A name that is missing here is a TypeScript error, so a typo cannot slip through.
export const en = {
  "nav.dashboard": "Dashboard",
  "nav.reservations": "Reservations",
  "nav.stays": "Check-in / out",
  "nav.guests": "Guests",
  "nav.rooms": "Rooms",
  "nav.roomTypes": "Room types",
  "nav.housekeeping": "Housekeeping",
  "nav.maintenance": "Maintenance",
  "nav.services": "Services",
  "nav.invoices": "Invoices",
  "nav.reports": "Reports",
  "nav.users": "Users",
  "nav.settings": "Settings",
  "nav.audit": "Audit log",

  "navGroup.frontDesk": "Front desk",
  "navGroup.rooms": "Rooms",
  "navGroup.money": "Money",
  "navGroup.admin": "Admin",

  "layout.skipToContent": "Skip to content",
  "layout.menu": "Menu",
  "layout.staff": "Staff",
  "layout.signedInAs": "Signed in as",
  "layout.demoSignIn": "Demo sign-in, sample data",
  "layout.demoRole": "Demo role",
  "layout.signOut": "Sign out",
  "layout.footer": "Staff dashboard",
  "layout.language": "Language",

  "role.admin": "Admin",
  "role.manager": "Manager",
  "role.receptionist": "Receptionist",
  "role.housekeeping": "Housekeeping",

  "roleSummary.admin": "Users, settings and the audit log",
  "roleSummary.manager": "Reports, rates and refunds",
  "roleSummary.receptionist": "Reservations, check-in and payments",
  "roleSummary.housekeeping": "Cleaning tasks and problem reports",

  "login.title": "Staff sign in",
  "login.demoHeading": "Demo mode: choose a role",
  "login.demoNote": "No password needed. Sample data only. Each role sees different screens.",
  "login.orEmail": "Or sign in with your email",
  "login.email": "Email",
  "login.password": "Password",
  "login.signIn": "Sign in",
  "login.signingIn": "Signing in…",
  "login.error": "Something went wrong. Try again.",
} as const;

// "nav.guests" | "nav.rooms" | ... : only names that exist above are allowed.
export type MessageKey = keyof typeof en;