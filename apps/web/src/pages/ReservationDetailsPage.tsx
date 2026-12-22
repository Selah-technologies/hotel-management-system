import { useCallback, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { cancelReservation, getMyReservation } from "../api/reservations";
import { Alert } from "../components/Alert";
import { Button, ButtonLink } from "../components/Button";
import { PolicyNotice } from "../components/PolicyNotice";
import { ReservationSummary } from "../components/ReservationSummary";
import { ErrorBlock, LoadingBlock } from "../components/States";
import { useLoad } from "../hooks/useLoad";
import { describeError } from "../lib/errors";
import { ONLINE_PAYMENT_ENABLED } from "../config";

export function ReservationDetailsPage() {
  const { id = "" } = useParams();
  return <Details key={id} id={id} />;
}

function Details({ id }: { id: string }) {
  const loader = useCallback(() => getMyReservation(id), [id]);
  const { data, loading, error, errorStatus, reload } = useLoad(loader);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const sending = useRef(false);

  async function onCancel() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setMessage(null);
    try {
      await cancelReservation(id);
      setMessage({ tone: "success", text: "Your reservation has been cancelled." });
      setConfirming(false);
      reload();
    } catch (err) {
      setMessage({ tone: "error", text: describeError(err) });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (loading) return <LoadingBlock />;
  if (errorStatus === 404) return <ErrorBlock message="We could not find this reservation." />;
  if (error || !data) return <ErrorBlock message={error ?? "Could not load."} onRetry={reload} />;

  // Only a hint to show the button. The API decides if cancelling is really allowed.
  const mayTry = data.status === "CONFIRMED";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/account/reservations" className="text-sm text-accent-dark underline">← My reservations</Link>
      <h1 className="mb-5 mt-3 text-3xl text-ink">Reservation</h1>
      <div className="space-y-5">
        {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
        <ReservationSummary r={data} />
        <PolicyNotice />
        {ONLINE_PAYMENT_ENABLED && data.status === "CONFIRMED" && data.paymentStatus !== "PAID" ? (
          <ButtonLink to={`/booking/${data.id}/pay`} variant="accent">Pay now</ButtonLink>
        ) : null}
        {mayTry ? (
          confirming ? (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-danger-soft p-4">
              <span className="text-sm text-danger">Cancel this reservation?</span>
              <Button variant="danger" disabled={busy} onClick={onCancel}>{busy ? "Cancelling…" : "Yes, cancel"}</Button>
              <Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>Keep it</Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setConfirming(true)}>Cancel reservation</Button>
          )
        ) : null}
      </div>
    </div>
  );
}
