import { useCallback, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { searchAvailability } from "../api/rooms";
import { createReservation } from "../api/reservations";
import { useAuth } from "../auth/useAuth";
import { ONLINE_PAYMENT_ENABLED } from "../config";
import { Alert } from "../components/Alert";
import { Button, ButtonLink } from "../components/Button";
import { FormField, TextAreaField } from "../components/FormField";
import { PolicyNotice } from "../components/PolicyNotice";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States";
import { StepsBar } from "../components/StepsBar";
import { useLoad } from "../hooks/useLoad";
import { nightsBetween, readStay, searchUrl, validateStay, type StayInput } from "../lib/dates";
import { describeError, fieldErrors, isRoomTaken } from "../lib/errors";
import { formatShortDate } from "../lib/formatDate";
import { formatMoney } from "../lib/formatMoney";
import type { AvailableRoomType } from "../types/availability";

// Booking step 3 of the funnel: guest details and review.
// The page asks the API again for availability, so the room id and the price are always fresh.
export function BookingPage() {
  const [params] = useSearchParams();
  const { user, loading } = useAuth();
  const type = params.get("type") ?? "";
  const stay = readStay(params);
  const problems = validateStay(stay);

  if (loading) return <LoadingBlock />;
  if (!type || Object.keys(problems).length > 0) return <Navigate to="/" replace />;
  if (!user) {
    const here = encodeURIComponent(`/book?${params.toString()}`);
    return <Navigate to={`/login?next=${here}`} replace />;
  }
  return <BookingForm key={`${type}|${stay.checkIn}|${stay.checkOut}|${stay.adults}`} type={type} stay={stay} />;
}

function BookingForm({ type, stay }: { type: string; stay: StayInput }) {
  const navigate = useNavigate();
  const loader = useCallback(
    () => searchAvailability({ checkIn: stay.checkIn, checkOut: stay.checkOut, adults: Number(stay.adults) }),
    [stay.checkIn, stay.checkOut, stay.adults],
  );
  const { data, loading, error, reload } = useLoad(loader);
  const [adults, setAdults] = useState(stay.adults);
  const [children, setChildren] = useState("0");
  const [requests, setRequests] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // stops a double click from sending two bookings

  if (loading) return <LoadingBlock label="Checking the room is still free…" />;
  if (error || !data) return <ErrorBlock message={error ?? "Could not load."} onRetry={reload} />;

  const line: AvailableRoomType | undefined = data.find((l: AvailableRoomType) => l.roomType.id === type);
  if (!line) {
    return (
      <div className="px-4 py-16">
        <EmptyBlock title="This room is no longer available for these dates">
          <ButtonLink to={searchUrl(stay)} variant="secondary" className="mt-3">
            Back to search
          </ButtonLink>
        </EmptyBlock>
      </div>
    );
  }

  const nights = nightsBetween(stay.checkIn, stay.checkOut);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!line || sending.current) return;
    const found: Record<string, string> = {};
    const a = Number(adults);
    const c = Number(children);
    if (!Number.isInteger(a) || a < 1 || a > 10) found.adults = "Enter 1 to 10 adults.";
    else if (a > line.roomType.maxAdults) found.adults = `This room holds up to ${line.roomType.maxAdults} adults.`;
    if (!Number.isInteger(c) || c < 0 || c > 10) found.children = "Enter 0 to 10 children.";
    else if (c > line.roomType.maxChildren) found.children = `This room allows up to ${line.roomType.maxChildren} children.`;
    if (requests.length > 500) found.specialRequests = "Maximum 500 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;

    sending.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const created = await createReservation({
        roomId: line.roomId,
        checkInDate: stay.checkIn,
        checkOutDate: stay.checkOut,
        adults: a,
        children: c,
        ...(requests.trim() ? { specialRequests: requests.trim() } : {}),
      });
      navigate(ONLINE_PAYMENT_ENABLED ? `/booking/${created.id}/pay` : `/booking/confirmation/${created.id}`, { replace: true });
    } catch (err) {
      setTaken(isRoomTaken(err));
      setErrors(fieldErrors(err));
      setMessage(describeError(err));
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <StepsBar current="details" />
      <h1 className="mb-6 mt-6 text-3xl text-ink">Review and confirm</h1>
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-xl border border-line bg-white p-6 lg:col-span-3">
          {message ? (
            <Alert tone="error">
              {message}
              {taken ? (
                <>
                  {" "}
                  <Link className="font-semibold underline" to={searchUrl(stay)}>
                    Back to search
                  </Link>
                </>
              ) : null}
            </Alert>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="adults" label="Adults" type="number" min={1} max={10} value={adults} error={errors.adults} onChange={(e) => setAdults(e.target.value)} />
            <FormField id="children" label="Children" type="number" min={0} max={10} value={children} error={errors.children} onChange={(e) => setChildren(e.target.value)} />
          </div>
          <TextAreaField id="specialRequests" label="Special requests (optional)" maxLength={500} value={requests} error={errors.specialRequests} hint={`${requests.length}/500`} onChange={(e) => setRequests(e.target.value)} />
          <PolicyNotice />
          <Button type="submit" variant="accent" disabled={busy} className="w-full">
            {busy ? "Confirming…" : "Confirm reservation"}
          </Button>
        </form>

        <aside className="h-fit rounded-xl border border-line bg-white p-6 lg:col-span-2">
          <h2 className="text-xl text-ink">{line.roomType.name}</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            <div className="flex justify-between py-2"><dt className="text-ink-soft">Check-in</dt><dd>{formatShortDate(stay.checkIn)}</dd></div>
            <div className="flex justify-between py-2"><dt className="text-ink-soft">Check-out</dt><dd>{formatShortDate(stay.checkOut)}</dd></div>
            <div className="flex justify-between py-2"><dt className="text-ink-soft">Nights</dt><dd>{nights}</dd></div>
            <div className="flex justify-between py-2"><dt className="text-ink-soft">Per night</dt><dd>{formatMoney(line.nightlyRate)}</dd></div>
            <div className="flex justify-between py-2 font-semibold"><dt>Total</dt><dd>{formatMoney(line.total)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-ink-soft">The final price is calculated by the hotel system when you confirm.</p>
        </aside>
      </div>
    </div>
  );
}
