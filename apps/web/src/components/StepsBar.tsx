const STEPS = ["Dates", "Choose room", "Details & review", "Confirmation"];

// Shows where the guest is in the booking funnel (handbook, booking funnel diagram). current is 1 to 4.
export function StepsBar({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm" aria-label="Booking steps">
      {STEPS.map((name, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={name} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                active ? "bg-accent text-white" : done ? "bg-ink text-white" : "bg-line text-ink-soft"
              }`}
            >
              {n}
            </span>
            <span className={active ? "font-semibold text-ink" : "text-ink-soft"}>{name}</span>
            {n < STEPS.length ? <span className="text-line">—</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
