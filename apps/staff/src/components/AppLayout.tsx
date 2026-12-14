import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router";
import { isStaffRole, STAFF_ROLES } from "../auth/standInUser";
import { useAuth } from "../auth/useAuth";
import { HOTEL_NAME, HOTEL_SHORT_NAME } from "../config";
import { useT } from "../i18n/language";
import { ROLE_KEYS } from "../i18n/roleKeys";
import { findNavItem, NAV_GROUP_KEYS, navSections } from "../navigation";
import LanguageSwitch from "./LanguageSwitch";
import { LogoMark } from "./Logo";
import NavIcon from "./NavIcon";

// Uses the browser's clock. The hotel's time zone is TO BE CONFIRMED WITH HOTEL.
// Dates in Amharic are done in the last step of the language work.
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
  const t = useT();
  const sections = navSections(user);
  const { pathname } = useLocation();
  const current = findNavItem(pathname);

  // The browser tab shows the page name, for example "Guests · Marsilen International Hotel".
  useEffect(() => {
    document.title = current ? `${t(current.labelKey)} · ${HOTEL_NAME}` : HOTEL_NAME;
  }, [current, t]);

  return (
    <div className="min-h-screen bg-white text-ink md:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        {t("layout.skipToContent")}
      </a>

      <aside className="flex flex-col border-b border-line bg-sidebar md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <LogoMark className="size-8 shrink-0 text-brand" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-ink">{HOTEL_SHORT_NAME}</p>
              <p className="text-xs text-ink-soft">{t("layout.staff")}</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm md:hidden"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {t("layout.menu")}
          </button>
        </div>
        <nav
          id="main-nav"
          aria-label="Main"
          className={`${menuOpen ? "block" : "hidden"} flex-1 p-2 md:block`}
        >
          {sections.map((section, index) => (
            <div key={section.heading ?? "top"} className={index === 0 ? "" : "mt-4"}>
              {section.heading ? (
                <p className="mb-1 px-3 text-xs font-semibold text-ink-soft">
                  {t(NAV_GROUP_KEYS[section.heading])}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
                          isActive
                            ? "bg-brand font-semibold text-white"
                            : "text-ink-soft hover:bg-black/5 hover:text-ink"
                        }`
                      }
                    >
                      <NavIcon to={item.to} />
                      {t(item.labelKey)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {user ? (
          <div className="hidden border-t border-line px-4 py-3 md:block">
            <p className="text-xs text-ink-soft">{t("layout.signedInAs")}</p>
            <p className="text-sm font-semibold text-ink">{t(ROLE_KEYS[user.role])}</p>
            <p className="text-xs text-ink-soft">{t("layout.demoSignIn")}</p>
          </div>
        ) : null}
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2 md:px-6">
          <p className="hidden text-sm text-ink-soft md:block">{formatToday()}</p>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitch />
            {user ? (
              <>
                <label className="flex items-center gap-2 text-sm text-ink-soft">
                  {t("layout.demoRole")}
                  <select
                    value={user.role}
                    onChange={(event) => {
                      if (isStaffRole(event.target.value)) signInAs(event.target.value);
                    }}
                    className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {STAFF_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {t(ROLE_KEYS[role])}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {t("layout.signOut")}
                </button>
              </>
            ) : null}
          </div>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-5 outline-none md:px-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
        <footer className="border-t border-line px-4 py-3 text-xs text-ink-soft md:px-6">
          {HOTEL_NAME} · {t("layout.footer")}
        </footer>
      </div>
    </div>
  );
}