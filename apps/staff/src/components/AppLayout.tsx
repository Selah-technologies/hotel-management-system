import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { isStaffRole, ROLE_LABELS, STAFF_ROLES } from "../auth/standInUser";
import { useAuth } from "../auth/useAuth";
import { HOTEL_NAME, HOTEL_SHORT_NAME } from "../config";
import { findNavItem, navSections } from "../navigation";
import { LogoMark } from "./Logo";
import NavIcon from "./NavIcon";

// Uses the browser's clock. The hotel's time zone is TO BE CONFIRMED WITH HOTEL.
function formatToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signInAs, signOut } = useAuth();
  const sections = navSections(user);
  const { pathname } = useLocation();
  const current = findNavItem(pathname);

  // The browser tab shows the page name, for example "Guests · Marsilen International Hotel".
  useEffect(() => {
    document.title = current ? `${current.label} · ${HOTEL_NAME}` : HOTEL_NAME;
  }, [current]);

  return (
    <div className="min-h-screen bg-paper text-ink md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <aside className="flex flex-col bg-deep text-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex min-w-0 items-center gap-3">
            <LogoMark className="size-9 shrink-0 text-brass" markColor="#0b3d3e" />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-lg font-semibold text-white">{HOTEL_SHORT_NAME}</p>
              <p className="text-xs text-white/60">Staff</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg border border-white/25 px-3 py-1.5 text-sm text-white outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brass md:hidden"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
        </div>
        <nav
          id="main-nav"
          aria-label="Main"
          className={`${menuOpen ? "block" : "hidden"} min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-1 md:block`}
        >
          {sections.map((section, index) => (
            <div key={section.heading ?? "top"} className={index === 0 ? "" : "mt-4"}>
              {section.heading ? (
                <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-white/55">{section.heading}</p>
              ) : null}
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `relative flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brass ${
                          isActive
                            ? "bg-white/12 font-semibold text-white before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:rounded-full before:bg-brass"
                            : "text-white/80 hover:bg-white/8 hover:text-white"
                        }`
                      }
                    >
                      <NavIcon to={item.to} />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {user ? (
          <div className="hidden items-center gap-3 border-t border-white/10 px-4 py-3 md:flex">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-brass text-sm font-semibold text-deep"
            >
              {ROLE_LABELS[user.role].slice(0, 1)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-white">{ROLE_LABELS[user.role]}</p>
              <p className="text-xs text-white/60">Demo sign-in, sample data</p>
            </div>
          </div>
        ) : null}
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-4 py-2 md:px-8">
          <p className="hidden text-sm text-ink-soft md:block">{formatToday()}</p>
          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-ink-soft">
                Demo role
                <select
                  value={user.role}
                  onChange={(event) => {
                    if (isStaffRole(event.target.value)) signInAs(event.target.value);
                  }}
                  className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {STAFF_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={signOut}
                className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink outline-none transition-colors hover:bg-sidebar focus-visible:ring-2 focus-visible:ring-brand"
              >
                Sign out
              </button>
            </div>
          ) : null}
        </header>
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 outline-none md:px-8 md:py-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
        <footer className="px-4 py-4 text-xs text-ink-soft md:px-8">
          {HOTEL_NAME} · Staff dashboard
        </footer>
      </div>
    </div>
  );
}
