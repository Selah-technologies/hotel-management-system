import type { ReactNode } from "react";

// The small box that shows a room number (or several, separated by commas).
export default function RoomChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-grid min-w-12 shrink-0 place-items-center rounded-md border border-line bg-white px-2 py-1 text-sm font-semibold tabular-nums text-ink">
      {children}
    </span>
  );
}