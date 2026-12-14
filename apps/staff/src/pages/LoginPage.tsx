import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { api, ApiError } from "../api/client";
import { STAFF_ROLES } from "../auth/standInUser";
import { useAuth } from "../auth/useAuth";
import LanguageSwitch from "../components/LanguageSwitch";
import { LogoMark } from "../components/Logo";
import { HOTEL_NAME, USE_SAMPLE_DATA } from "../config";
import { useT } from "../i18n/language";
import { ROLE_KEYS, ROLE_SUMMARY_KEYS } from "../i18n/roleKeys";

const INPUT_CLASS =
  "mb-4 mt-1 block w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand";

export default function LoginPage() {
  const navigate = useNavigate();
  const { signInAs } = useAuth();
  const t = useT();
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
      setError(err instanceof ApiError ? err.message : t("login.error"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-sidebar px-4 py-8">
      <div className="w-full max-w-md rounded-xl border border-line border-t-4 border-t-brand bg-white p-6 md:p-8">
        <div className="mb-4 flex justify-end">
          <LanguageSwitch />
        </div>
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="mb-3 size-16 text-brand" />
          <p className="text-sm font-semibold text-ink">{HOTEL_NAME}</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">{t("login.title")}</h1>
        </div>

        {USE_SAMPLE_DATA ? (
          <section aria-labelledby="demo-heading" className="mb-6">
            <h2 id="demo-heading" className="text-sm font-semibold text-ink">
              {t("login.demoHeading")}
            </h2>
            <p className="mb-3 mt-1 text-sm text-ink-soft">{t("login.demoNote")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {STAFF_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    signInAs(role);
                    navigate("/dashboard", { replace: true });
                  }}
                  className="rounded-lg border border-line p-3 text-left outline-none transition-colors hover:border-brand hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <span className="block text-sm font-semibold text-ink">{t(ROLE_KEYS[role])}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{t(ROLE_SUMMARY_KEYS[role])}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <form onSubmit={handleSubmit} className={USE_SAMPLE_DATA ? "border-t border-line pt-6" : ""}>
          {USE_SAMPLE_DATA ? (
            <h2 className="mb-3 text-sm font-semibold text-ink">{t("login.orEmail")}</h2>
          ) : null}

          <label htmlFor="email" className="block text-sm font-semibold text-ink">
            {t("login.email")}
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
            {t("login.password")}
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
            className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {submitting ? t("login.signingIn") : t("login.signIn")}
          </button>
        </form>
      </div>
    </main>
  );
}