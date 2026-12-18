import { HOTEL_NAME } from "../config";

// SAMPLE logo (same placeholder mark as the staff app). The real logo is TO BE CONFIRMED WITH HOTEL.
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" className={light ? "fill-white" : "fill-ink"} />
        <path d="M8 23V13l8-5 8 5v10" fill="none" stroke="#a9812f" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 23v-6h6v6" fill="none" stroke="#a9812f" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span className={`font-serif text-lg leading-tight ${light ? "text-white" : "text-ink"}`}>{HOTEL_NAME}</span>
    </span>
  );
}
