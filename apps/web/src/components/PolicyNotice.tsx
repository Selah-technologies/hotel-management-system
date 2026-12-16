import { CANCELLATION_POLICY_TEXT } from "../config";

// The cancellation policy is the hotel's decision. Until it is confirmed we show no invented rule.
export function PolicyNotice() {
  return (
    <p className="rounded-lg bg-paper px-3.5 py-3 text-sm text-ink-soft">
      <strong className="text-ink">Cancellation: </strong>
      {CANCELLATION_POLICY_TEXT ?? "The cancellation policy will be shown here once the hotel confirms it. (TO BE CONFIRMED WITH HOTEL)"}
    </p>
  );
}
