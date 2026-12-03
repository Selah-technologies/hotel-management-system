import type { ReactNode } from "react";
import { Link } from "react-router";
import Chevron from "./Chevron";

export type KpiTone = "blue" | "slate" | "orange" | "green";

// Same colour pairs as the status badges, so a colour always means the same thing.
const TONES: Record<KpiTone, string> = {
  blue: "bg-blue-100 text-blue-900",
  slate: "bg-slate-100 text-slate-900",
  orange: "bg-orange-100 text-orange-900",
  green: "bg-green-100 text-green-900",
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
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-ink-soft">{label}</span>
        <span className="mt-1 block text-4xl font-semibold leading-none tabular-nums text-ink">
          {value}
        </span>
        {/* Always one line tall, so every card has the same height. */}
        <span className="mt-2 block min-h-4 text-xs text-ink-soft">{note ?? ""}</span>
      </span>
      {to ? (
        <Chevron className="mt-2 size-4 text-ink-soft transition-colors group-hover:text-ink" />
      ) : null}
    </>
  );

  const base = "flex items-start gap-3 rounded-xl border border-line bg-white p-4";
  if (!to) return <div className={base}>{content}</div>;
  return (
    <Link
      to={to}
      className={`group ${base} outline-none transition-colors hover:bg-sidebar focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2`}
    >
      {content}
    </Link>
  );
}