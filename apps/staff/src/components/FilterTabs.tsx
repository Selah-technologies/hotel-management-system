type FilterOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

type FilterTabsProps<T extends string> = {
  label: string; // read out by screen readers, for example "Filter rooms by status"
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

// A row of connected choices (one is on). T means "the kind of value each choice stands for".
export default function FilterTabs<T extends string>({ label, options, value, onChange }: FilterTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-line bg-white p-1 shadow-[0_1px_2px_rgba(11,61,62,0.06)]"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
              active ? "bg-brand text-white shadow-sm" : "text-ink-soft hover:bg-sidebar hover:text-ink"
            }`}
          >
            {option.label}
            {option.count !== undefined ? (
              <span
                className={`rounded-full px-1.5 text-xs tabular-nums ${
                  active ? "bg-white/20 text-white" : "bg-sidebar text-ink-soft"
                }`}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
