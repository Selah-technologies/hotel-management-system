import { CARD } from "./cardStyles";

type StatBoxProps = {
  label: string;
  value: string;
  note?: string | undefined;
};

// A plain number with a label. Used on the report screens.
export default function StatBox({ label, value, note }: StatBoxProps) {
  return (
    <div className={`${CARD} p-5`}>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-4xl font-semibold tabular-nums text-ink">{value}</p>
      {note ? <p className="mt-0.5 text-xs text-ink-soft">{note}</p> : null}
    </div>
  );
}
