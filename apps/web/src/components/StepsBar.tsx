import { ONLINE_PAYMENT_ENABLED } from "../config";

const ALL = [
  { key: "dates", label: "Dates" },
  { key: "room", label: "Choose room" },
  { key: "details", label: "Details & review" },
  { key: "payment", label: "Payment" },
  { key: "done", label: "Confirmation" },
] as const;

export type StepKey = (typeof ALL)[number]["key"];

// Shows where the guest is in the booking funnel (handbook, booking funnel diagram).
// The Payment step only appears when config.ts has ONLINE_PAYMENT_ENABLED = true.
export function StepsBar({ current }: { current: StepKey }) {
  const steps = ONLINE_PAYMENT_ENABLED ? ALL : ALL.filter((s) => s.key !== "payment");
  const at = steps.findIndex((s) => s.key === current);
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm" aria-label="Booking steps">
      {steps.map((s, i) => {
        const done = i < at;
        const active = i === at;
        return (
          <li key={s.key} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                active ? "bg-accent text-white" : done ? "bg-ink text-white" : "bg-line text-ink-soft"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className={active ? "font-semibold text-ink" : "text-ink-soft"}>{s.label}</span>
            {i < steps.length - 1 ? <span className="text-line">—</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
