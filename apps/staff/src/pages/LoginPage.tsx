import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { api, ApiError } from "../api/client";
import { ROLE_LABELS, STAFF_ROLES } from "../auth/standInUser";
import type { StaffRole } from "../auth/types";
import { useAuth } from "../auth/useAuth";
import { LogoMark } from "../components/Logo";
import { HOTEL_NAME, USE_SAMPLE_DATA } from "../config";

// One line for each role, taken from the handbook's PROPOSED permission matrix.
// TO BE CONFIRMED WITH HOTEL, like the matrix itself.
const ROLE_SUMMARY: Record<StaffRole, string> = {
  ADMIN: "Users, settings and the audit log",
  MANAGER: "Reports, rates and refunds",
  RECEPTIONIST: "Reservations, check-in and payments",
  HOUSEKEEPING: "Cleaning tasks and problem reports",
};

const INPUT_CLASS =
  "mb-4 mt-1 block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand";

export default function LoginPage() {
  const navigate = useNavigate();
  const { signInAs } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    setError(null);
    setSubmitting(true);
    try {
      // ASSUMED request body. TO BE CONFIRMED WITH MEMBER 2.
      await api("/auth/staff/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      // TEMPORARY: the signed-in user is not stored yet (needs GET /api/auth/me).
      navigate("/dashboard", { replace: true });
    } catch (err) {
      // Show the server's own message for known errors (for example wrong password).
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* The hotel side. On a phone it is a short banner above the form. */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-deep px-6 py-8 text-white md:px-12 md:py-14">
        {/* A faint roofline, echoing the logo. Decoration only. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 200"
          className="pointer-events-none absolute -bottom-6 -right-10 hidden w-[28rem] text-white/[0.06] md:block"
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 190V60l90 80 90-80 90 80 90-80v130" />
        </svg>
        <div className="relative flex items-center gap-3">
          <LogoMark className="size-11 text-brass" markColor="#0b3d3e" />
          <p className="text-sm font-semibold tracking-wide text-white/80">Staff</p>
        </div>
        <div className="relative mt-8 md:mt-0">
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">{HOTEL_NAME}</h1>
          <div aria-hidden="true" className="mt-4 h-0.5 w-12 rounded-full bg-brass" />
          <p className="mt-4 max-w-xs text-sm text-white/75">
            Reservations, check-in, housekeeping and billing, in one place.
          </p>
        </div>
        <p className="relative mt-8 hidden text-xs text-white/50 md:block">Staff dashboard</p>
      </section>

      <section className="grid place-items-center px-4 py-8 md:px-10">
        <div className="w-full max-w-md">
          <h2 className="font-display text-3xl font-semibold text-ink">Staff sign in</h2>

          {USE_SAMPLE_DATA ? (
            <section aria-labelledby="demo-heading" className="mb-6 mt-6">
              <h3 id="demo-heading" className="text-sm font-semibold text-ink">
                Demo mode: choose a role
              </h3>
              <p className="mb-3 mt-1 text-sm text-ink-soft">
                No password needed. Sample data only. Each role sees different screens.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {STAFF_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      signInAs(role);
                      navigate("/dashboard", { replace: true });
                    }}
                    className="rounded-xl border border-line bg-white p-3 text-left shadow-[0_1px_2px_rgba(11,61,62,0.06)] outline-none transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span className="block text-sm font-semibold text-ink">{ROLE_LABELS[role]}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{ROLE_SUMMARY[role]}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <form onSubmit={handleSubmit} className={USE_SAMPLE_DATA ? "border-t border-line pt-6" : "mt-6"}>
            {USE_SAMPLE_DATA ? (
              <h3 className="mb-3 text-sm font-semibold text-ink">Or sign in with your email</h3>
            ) : null}

            <label htmlFor="email" className="block text-sm font-semibold text-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={INPUT_CLASS}
            />

            <label htmlFor="password" className="block text-sm font-semibold text-ink">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={INPUT_CLASS}
            />

            {error ? (
              <p role="alert" className="mb-4 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm outline-none transition hover:bg-deep focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 active:translate-y-px disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
