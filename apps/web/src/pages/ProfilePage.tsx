import { useState, type FormEvent } from "react";
import { changePassword, updateProfile } from "../api/profile";
import { useAuth } from "../auth/useAuth";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { PageHeader } from "../components/PageHeader";
import { MIN_PASSWORD_LENGTH } from "../config";
import { describeError, fieldErrors } from "../lib/errors";

export function ProfilePage() {
  const { user, refresh } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileMsg, setProfileMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [pwMsg, setPwMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPw, setSavingPw] = useState(false);

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) return setProfileErrors({ fullName: "Enter your full name." });
    setProfileErrors({});
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await updateProfile({ fullName: fullName.trim(), phone: phone.trim() || undefined });
      await refresh();
      setProfileMsg({ tone: "success", text: "Profile saved." });
    } catch (err) {
      setProfileErrors(fieldErrors(err));
      setProfileMsg({ tone: "error", text: describeError(err) });
    } finally {
      setSavingProfile(false);
    }
  }

  async function onChangePassword(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!current) found.currentPassword = "Enter your current password.";
    if (next.length < MIN_PASSWORD_LENGTH) found.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    setPwErrors(found);
    if (Object.keys(found).length) return;
    setSavingPw(true);
    setPwMsg(null);
    try {
      await changePassword({ currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setPwMsg({ tone: "success", text: "Password changed." });
    } catch (err) {
      setPwErrors(fieldErrors(err));
      setPwMsg({ tone: "error", text: describeError(err) });
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageHeader title="My profile" subtitle={user?.email} />
      <form onSubmit={onSaveProfile} noValidate className="space-y-4 rounded-xl border border-line bg-white p-6">
        {profileMsg ? <Alert tone={profileMsg.tone}>{profileMsg.text}</Alert> : null}
        <FormField id="fullName" label="Full name" value={fullName} error={profileErrors.fullName} onChange={(e) => setFullName(e.target.value)} />
        <FormField id="phone" label="Phone" type="tel" value={phone} error={profileErrors.phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving…" : "Save profile"}</Button>
      </form>

      <form onSubmit={onChangePassword} noValidate className="mt-6 space-y-4 rounded-xl border border-line bg-white p-6">
        <h2 className="text-xl text-ink">Change password</h2>
        {pwMsg ? <Alert tone={pwMsg.tone}>{pwMsg.text}</Alert> : null}
        <FormField id="currentPassword" label="Current password" type="password" autoComplete="current-password" value={current} error={pwErrors.currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        <FormField id="newPassword" label="New password" type="password" autoComplete="new-password" hint={`At least ${MIN_PASSWORD_LENGTH} characters.`} value={next} error={pwErrors.newPassword} onChange={(e) => setNext(e.target.value)} />
        <Button type="submit" variant="secondary" disabled={savingPw}>{savingPw ? "Saving…" : "Change password"}</Button>
      </form>
    </div>
  );
}
