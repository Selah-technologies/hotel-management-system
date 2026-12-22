import { useCallback } from "react";
import { useParams } from "react-router";
import { getMyReservation } from "../api/reservations";
import { ButtonLink } from "../components/Button";
import { ReservationSummary } from "../components/ReservationSummary";
import { ErrorBlock, LoadingBlock } from "../components/States";
import { StepsBar } from "../components/StepsBar";
import { Alert } from "../components/Alert";
import { useLoad } from "../hooks/useLoad";
import { ONLINE_PAYMENT_ENABLED } from "../config";

export function ConfirmationPage() {
  const { id = "" } = useParams();
  return <Confirmation key={id} id={id} />;
}

function Confirmation({ id }: { id: string }) {
  const loader = useCallback(() => getMyReservation(id), [id]);
  const { data, loading, error, reload } = useLoad(loader);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <StepsBar current="done" />
      {loading ? <LoadingBlock /> : null}
      {error ? <ErrorBlock message={error} onRetry={reload} /> : null}
      {data ? (
        <div className="mt-6 space-y-5">
          <h1 className="text-3xl text-ink">Your reservation is {data.status === "CONFIRMED" ? "confirmed" : "received"}</h1>
          <ReservationSummary r={data} />
          <Alert tone="info">Keep your reservation code. If email confirmation is turned on by the hotel, a copy is sent to you.</Alert>
          {ONLINE_PAYMENT_ENABLED && data.status === "CONFIRMED" && data.paymentStatus !== "PAID" ? (
            <ButtonLink to={`/booking/${data.id}/pay`} variant="accent">Pay now</ButtonLink>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={`/account/reservations/${data.id}`} variant="primary">View reservation</ButtonLink>
            <ButtonLink to="/account/reservations" variant="secondary">My reservations</ButtonLink>
          </div>
        </div>
      ) : null}
    </div>
  );
}
