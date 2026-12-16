import { hasAnyPermission } from "./auth/permissions";
import type { CurrentUser, Permission } from "./auth/types";

// The short headings in the sidebar. Dashboard has no heading (group is null).
export type NavGroup = "Front desk" | "Rooms" | "Money" | "Admin";

// The order the headings appear in.
export const NAV_GROUPS: NavGroup[] = ["Front desk", "Rooms", "Money", "Admin"];

export type NavItem = {
  to: string;
  label: string;
  group: NavGroup | null;
  // The user needs at least one of these. No list means any signed-in staff member.
  anyOf?: Permission[];
};

// From handbook Chapter 30 (menu table) and Chapter 28 (staff routes).
// The order here is the order in the sidebar. The grouping is a usability choice,
// TO BE CONFIRMED WITH THE TEAM (Member 4, UX).
export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", group: null },

  { to: "/reservations", label: "Reservations", group: "Front desk", anyOf: ["reservations.view"] },
  { to: "/stays", label: "Check-in / out", group: "Front desk", anyOf: ["stays.check_in"] },
  { to: "/guests", label: "Guests", group: "Front desk", anyOf: ["guests.view"] },

  { to: "/rooms", label: "Rooms", group: "Rooms", anyOf: ["rooms.view"] },
  { to: "/room-types", label: "Room types", group: "Rooms", anyOf: ["rooms.manage", "rates.manage"] },
  {
    to: "/housekeeping",
    label: "Housekeeping",
    group: "Rooms",
    anyOf: ["housekeeping.view_all", "housekeeping.view_own"],
  },
  { to: "/maintenance", label: "Maintenance", group: "Rooms", anyOf: ["maintenance.report"] },
  { to: "/services", label: "Services", group: "Rooms", anyOf: ["services.catalog"] },

  { to: "/invoices", label: "Invoices", group: "Money", anyOf: ["invoices.view"] },
  { to: "/reports", label: "Reports", group: "Money", anyOf: ["reports.operational"] },

  { to: "/users", label: "Users", group: "Admin", anyOf: ["users.manage"] },
  { to: "/settings", label: "Settings", group: "Admin", anyOf: ["settings.manage"] },
  { to: "/audit", label: "Audit log", group: "Admin", anyOf: ["audit.view"] },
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