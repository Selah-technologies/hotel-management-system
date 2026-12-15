import { USE_SAMPLE_DATA } from "../config";

// A small, quiet label. It stays honest (the data is not real yet) without shouting.
export default function SampleDataNotice() {
  if (!USE_SAMPLE_DATA) return null;
  return (
    <p className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-ink-soft">
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brass" />
      Showing sample data. This screen is not connected to the hotel&apos;s system yet.
    </p>
  );
}
