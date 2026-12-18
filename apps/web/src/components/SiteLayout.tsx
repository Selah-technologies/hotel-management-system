import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth";
import { CONTACT, HOTEL_NAME, ONLINE_PAYMENT_ENABLED } from "../config";
import { Button, ButtonLink } from "./Button";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { SampleDataNotice } from "./SampleDataNotice";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/rooms", label: "Rooms", end: false },
  { to: "/facilities", label: "Facilities", end: false },
  { to: "/gallery", label: "Gallery", end: false },
  { to: "/contact", label: "Contact", end: false },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? "text-accent-dark" : "text-ink hover:text-accent-dark"}`;

export function SiteLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function onLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <SampleDataNotice />
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" aria-label={`${HOTEL_NAME}, home`} onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <NavLink to="/account/reservations" className={linkClass}>
                  My reservations
                </NavLink>
                <NavLink to="/account/profile" className={linkClass}>
                  {user.fullName.split(" ")[0]}
                </NavLink>
                <Button variant="secondary" onClick={onLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <ButtonLink to="/login" variant="primary">
                Login
              </ButtonLink>
            )}
          </div>
          <button
            type="button"
            className="rounded-md p-2 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
        {open ? (
          <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden" aria-label="Mobile">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={linkClass} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <NavLink to="/account/reservations" className={linkClass} onClick={() => setOpen(false)}>
                  My reservations
                </NavLink>
                <NavLink to="/account/profile" className={linkClass} onClick={() => setOpen(false)}>
                  Profile
                </NavLink>
                <Button variant="secondary" onClick={onLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <ButtonLink to="/login" onClick={() => setOpen(false)}>
                Login
              </ButtonLink>
            )}
          </nav>
        ) : null}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-night text-night-soft">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            {ONLINE_PAYMENT_ENABLED ? <p className="mt-4 text-xs">Pay online with Telebirr or CBE Birr.</p> : null}
          </div>
          <nav aria-label="Explore" className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white">Explore</p>
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="block hover:text-white">
                {n.label}
              </Link>
            ))}
            <Link to="/about" className="block hover:text-white">
              About us
            </Link>
          </nav>
          <nav aria-label="Your account" className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white">Your account</p>
            <Link to="/account/reservations" className="block hover:text-white">
              My reservations
            </Link>
            <Link to="/account/profile" className="block hover:text-white">
              Profile
            </Link>
          </nav>
          <ul className="space-y-2">
            <li className="text-xs uppercase tracking-widest text-white">Contact</li>
            <li className="flex items-center gap-2">
              <Icon name="pin" size={16} /> {CONTACT.address ?? "Address (to be confirmed with hotel)"}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="phone" size={16} /> {CONTACT.phone ?? "Phone (to be confirmed)"}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="mail" size={16} /> {CONTACT.email ?? "Email (to be confirmed)"}
            </li>
            <li>
              {CONTACT.mapUrl ? (
                <a href={CONTACT.mapUrl} className="underline" target="_blank" rel="noreferrer">
                  View on map
                </a>
              ) : (
                <span>Map (to be confirmed)</span>
              )}
            </li>
          </ul>
        </div>
        <p className="border-t border-night-line py-4 text-center text-xs">© {new Date().getFullYear()} {HOTEL_NAME}</p>
      </footer>
    </div>
  );
}
