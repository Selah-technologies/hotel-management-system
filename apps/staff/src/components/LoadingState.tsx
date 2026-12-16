type LoadingStateProps = {
  label: string; // for example "Loading rooms…" (read out by screen readers)
  rows?: number;
};

// Soft grey shapes while data loads, instead of a line of text.
// The shapes pulse gently (and stand still for people who prefer less motion).
export default function LoadingState({ label, rows = 4 }: LoadingStateProps) {
  return (
    <div role="status" className="rounded-xl border border-line bg-white p-4">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-3">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex animate-shimmer items-center gap-4">
            <div className="h-5 w-14 rounded-md bg-sidebar" />
            <div className="h-5 flex-1 rounded-md bg-sidebar" />
            <div className="hidden h-5 w-24 rounded-md bg-sidebar sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
