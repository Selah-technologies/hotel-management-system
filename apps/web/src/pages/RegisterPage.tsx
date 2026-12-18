import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/useAuth";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { MIN_PASSWORD_LENGTH } from "../config";
import { describeError, fieldErrors, safeNext } from "../lib/errors";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"), "/account/reservations");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={next} replace />;

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!form.fullName.trim()) found.fullName = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email.";
    if (form.password.length < MIN_PASSWORD_LENGTH) found.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setError(null);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
      });
      navigate(next, { replace: true });
    } catch (err) {
      setErrors(fieldErrors(err));
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl text-ink">Create your account</h1>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4 rounded-xl border border-line bg-white p-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <FormField id="fullName" label="Full name" autoComplete="name" value={form.fullName} error={errors.fullName} onChange={set("fullName")} />
        <FormField id="email" label="Email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={set("email")} />
        <FormField id="phone" label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} error={errors.phone} onChange={set("phone")} />
        <FormField id="password" label="Password" type="password" autoComplete="new-password" hint={`At least ${MIN_PASSWORD_LENGTH} characters.`} value={form.password} error={errors.password} onChange={set("password")} />
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-soft">
        Already have an account?{" "}
        <Link className="font-medium text-accent-dark underline" to={`/login?next=${encodeURIComponent(next)}`}>
          Log in
        </Link>
      </p>
    </div>
  );
}
