import { hasAnyPermission } from "./auth/permissions";
import type { CurrentUser, Permission } from "./auth/types";
import type { MessageKey } from "./i18n/en";

// The short headings in the sidebar. Dashboard has no heading (group is null).
export type NavGroup = "Front desk" | "Rooms" | "Money" | "Admin";

// The order the headings appear in.
export const NAV_GROUPS: NavGroup[] = ["Front desk", "Rooms", "Money", "Admin"];

// The text name of each heading (the words live in src/i18n).
export const NAV_GROUP_KEYS: Record<NavGroup, MessageKey> = {
  "Front desk": "navGroup.frontDesk",
  Rooms: "navGroup.rooms",
  Money: "navGroup.money",
  Admin: "navGroup.admin",
};

export type NavItem = {
  to: string;
  labelKey: MessageKey;
  group: NavGroup | null;
  // The user needs at least one of these. No list means any signed-in staff member.
  anyOf?: Permission[];
};

// From handbook Chapter 30 (menu table) and Chapter 28 (staff routes).
// The order here is the order in the sidebar. The grouping is a usability choice,
// TO BE CONFIRMED WITH THE TEAM (Member 4, UX).
export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", labelKey: "nav.dashboard", group: null },

  { to: "/reservations", labelKey: "nav.reservations", group: "Front desk", anyOf: ["reservations.view"] },
  { to: "/stays", labelKey: "nav.stays", group: "Front desk", anyOf: ["stays.check_in"] },
  { to: "/guests", labelKey: "nav.guests", group: "Front desk", anyOf: ["guests.view"] },

  { to: "/rooms", labelKey: "nav.rooms", group: "Rooms", anyOf: ["rooms.view"] },
  { to: "/room-types", labelKey: "nav.roomTypes", group: "Rooms", anyOf: ["rooms.manage", "rates.manage"] },
  {
    to: "/housekeeping",
    labelKey: "nav.housekeeping",
    group: "Rooms",
    anyOf: ["housekeeping.view_all", "housekeeping.view_own"],
  },
  { to: "/maintenance", labelKey: "nav.maintenance", group: "Rooms", anyOf: ["maintenance.report"] },
  { to: "/services", labelKey: "nav.services", group: "Rooms", anyOf: ["services.catalog"] },

  { to: "/invoices", labelKey: "nav.invoices", group: "Money", anyOf: ["invoices.view"] },
  { to: "/reports", labelKey: "nav.reports", group: "Money", anyOf: ["reports.operational"] },

  { to: "/users", labelKey: "nav.users", group: "Admin", anyOf: ["users.manage"] },
  { to: "/settings", labelKey: "nav.settings", group: "Admin", anyOf: ["settings.manage"] },
  { to: "/audit", labelKey: "nav.audit", group: "Admin", anyOf: ["audit.view"] },
];

// Convenience for honest users only. The backend decides what is actually allowed.
export function visibleNavItems(user: CurrentUser | null): NavItem[] {
  return NAV_ITEMS.filter((item) => hasAnyPermission(user, item.anyOf));
}

// One block of the sidebar: an optional heading and its items.
export type NavSection = { heading: NavGroup | null; items: NavItem[] };

// The visible items, split into sections. A section with no visible items is left out,
// so a role never sees an empty heading.
export function navSections(user: CurrentUser | null): NavSection[] {
  const items = visibleNavItems(user);
  const sections: NavSection[] = [];

  const top = items.filter((item) => item.group === null);
  if (top.length > 0) sections.push({ heading: null, items: top });

  for (const group of NAV_GROUPS) {
    const inGroup = items.filter((item) => item.group === group);
    if (inGroup.length > 0) sections.push({ heading: group, items: inGroup });
  }
  return sections;
}

// Finds the menu item that owns an address, e.g. "/reservations/42" belongs to "/reservations".
export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
}