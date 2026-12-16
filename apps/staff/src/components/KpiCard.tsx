import type { ReactNode } from "react";
import { Link } from "react-router";
import { CARD } from "./cardStyles";

export type KpiTone = "blue" | "slate" | "orange" | "green";

// Colour is kept for meaning. A warning (orange) stands out. Everything else uses the calm
// brand colour, so four coloured cards do not compete for attention.
const TONES: Record<KpiTone, string> = {
  blue: "bg-brand/10 text-brand",
  slate: "bg-brand/10 text-brand",
  orange: "bg-orange-100 text-orange-900",
  green: "bg-brand/10 text-brand",
};

type KpiCardProps = {
  label: string;
  value: string;
  note?: string | undefined;
  tone: KpiTone;
  icon: ReactNode;
  to?: string | undefined; // when given, the whole card is a link to that screen
};

export default function KpiCard({ label, value, note, tone, icon, to }: KpiCardProps) {
  const content = (
    <>
      <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-ink-soft">{label}</span>
        <span className="mt-0.5 block font-display text-4xl font-semibold tabular-nums text-ink">{value}</span>
        {note ? <span className="mt-0.5 block text-xs text-ink-soft">{note}</span> : null}
      </span>
    </>
  );

  const base = `flex items-start gap-3 md:gap-4 ${CARD} p-4 md:p-5`;
  if (!to) return <div className={base}>{content}</div>;
  return (
    <Link
      to={to}
      className={`${base} outline-none transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2`}
    >
      {content}
    </Link>
  );
}