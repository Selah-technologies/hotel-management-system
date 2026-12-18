import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { getMyReservation } from "../api/reservations";
import { startPayment } from "../api/payments";
import { Alert } from "../components/Alert";
import { Button, ButtonLink } from "../components/Button";
import { FormField } from "../components/FormField";
import { ReservationSummary } from "../components/ReservationSummary";
import { ErrorBlock, LoadingBlock } from "../components/States";
import { StepsBar } from "../components/StepsBar";
import { ONLINE_PAYMENT_ENABLED } from "../config";
import { useLoad } from "../hooks/useLoad";
import { describeError, fieldErrors } from "../lib/errors";
import { formatMoney } from "../lib/formatMoney";
import { isLikelyPhone, METHOD_LABEL } from "../lib/payments";
import { PAYMENT_METHODS, type PaymentMethod } from "../types/payments";

const POLL_MS = 3000;
const GIVE_UP_MS = 5 * 60 * 1000;

export function PayPage() {
  const { id = "" } = useParams();
  return <Pay key={id} id={id} />;
}

// IMPORTANT: this page never decides that a payment worked. It asks the backend to start the payment,
// then keeps reading the reservation until the backend says PAID or FAILED.
function Pay({ id }: { id: string }) {
  const loader = useCallback(() => getMyReservation(id), [id]);
  const { data, loading, error, errorStatus, reload } = useLoad(loader);
  const [method, setMethod] = useState<PaymentMethod>("TELEBIRR");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false); // this page started a payment
  const [timedOut, setTimedOut] = useState(false);

  const status = data?.paymentStatus ?? "UNPAID";
  const waiting = status === "PENDING" || (started && status !== "PAID" && status !== "FAILED");

  useEffect(() => {
    if (!waiting) return;
    const poll = setInterval(reload, POLL_MS);
    const giveUp = setTimeout(() => setTimedOut(true), GIVE_UP_MS);
    return () => {
      clearInterval(poll);
      clearTimeout(giveUp);
    };
    // reload only bumps a counter, so an older copy of it is fine
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);

  if (!ONLINE_PAYMENT_ENABLED) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert tone="info">Online payment is not available yet.</Alert>
      </div>
    );
  }
  if (loading) return <LoadingBlock />;
  if (errorStatus === 404) return <ErrorBlock message="We could not find this reservation." />;
  if (error || !data) return <ErrorBlock message={error ?? "Could not load."} onRetry={reload} />;

  async function onPay(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!isLikelyPhone(phone)) return setErrors({ phone: "Enter the phone number registered with your wallet." });
    setErrors({});
    setMessage(null);
    setTimedOut(false);
    setBusy(true);
    try {
      const payment = await startPayment(id, { method, phone: phone.replace(/[\s-]/g, "") });
      setStarted(true);
      // Redirect style: the wallet's own page asks the guest to approve, then sends them back here.
      if (payment.checkoutUrl && payment.checkoutUrl.startsWith("https://")) {
        window.location.assign(payment.checkoutUrl);
        return;
      }
      reload();
    } catch (err) {
      setErrors(fieldErrors(err));
      setMessage(describeError(err));
    } finally {
      setBusy(false);
    }
  }

  const label = METHOD_LABEL[method];
  const cancelled = data.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <StepsBar current="payment" />
      <h1 className="mb-6 mt-6 text-3xl text-ink">Payment</h1>
      <div className="grid gap-6 md:grid-cols-5">
        <div className="space-y-4 md:col-span-3">
          {cancelled ? <Alert tone="warning">This reservation is cancelled, so it cannot be paid.</Alert> : null}

          {status === "PAID" ? (
            <div className="space-y-4">
              <Alert tone="success">Payment received. Thank you!</Alert>
              <ButtonLink to={`/booking/confirmation/${id}`} variant="accent">
                See my confirmation
              </ButtonLink>
            </div>
          ) : null}

          {waiting && status !== "PAID" ? (
            <div role="status" className="space-y-4 rounded-xl border border-line bg-white p-6 text-center">
              <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" />
              <p className="text-ink">Waiting for confirmation from your wallet…</p>
              <p className="text-sm text-ink-soft">
                Approve the payment on your phone. Keep this page open. It updates by itself.
              </p>
              {timedOut ? (
                <Alert tone="warning">
                  This is taking longer than expected. You can leave this page. Your reservation page shows the payment
                  result once the hotel system receives it.
                </Alert>
              ) : null}
            </div>
          ) : null}

          {!waiting && status !== "PAID" && !cancelled ? (
            <form onSubmit={onPay} noValidate className="space-y-5 rounded-xl border border-line bg-white p-6">
              {status === "FAILED" ? <Alert tone="error">The payment did not go through. You can try again.</Alert> : null}
              {message ? <Alert tone="error">{message}</Alert> : null}
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-ink">Pay with</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PAYMENT_METHODS.map((m) => (
                    <label
                      key={m}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        method === m ? "border-accent bg-accent-soft" : "border-line hover:border-accent"
                      }`}
                    >
                      <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="accent-[#a9812f]" />
                      <span className="font-semibold text-ink">{METHOD_LABEL[m]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <FormField
                id="phone"
                label={`${label} phone number`}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="09xxxxxxxx"
                value={phone}
                error={errors.phone}
                hint={`The number registered with ${label}. You approve the payment on that phone.`}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Button type="submit" variant="accent" disabled={busy || data.totalAmount == null} className="w-full">
                {busy ? "Starting payment…" : `Pay ${data.totalAmount != null ? formatMoney(data.totalAmount) : ""} with ${label}`}
              </Button>
              <p className="text-xs text-ink-soft">
                The amount is set by the hotel system, not by this page. (Payment rules are TO BE CONFIRMED WITH HOTEL.)
              </p>
            </form>
          ) : null}

          <Link to={`/booking/confirmation/${id}`} className="inline-block text-sm text-accent-dark underline">
            Not now — go to my reservation
          </Link>
        </div>
        <div className="md:col-span-2">
          <ReservationSummary r={data} />
        </div>
      </div>
    </div>
  );
}
