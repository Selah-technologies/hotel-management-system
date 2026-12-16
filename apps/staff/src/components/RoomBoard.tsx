import { Link } from "react-router";
import type { Room, RoomStatus } from "../types/rooms";
import { statusLabel } from "./StatusBadge";

// One small tile per room, like the key rack at a front desk. Colour shows the status;
// the status is also in each tile's label for screen readers, and the legend shows the words.
const TILE_COLORS: Record<RoomStatus, string> = {
  AVAILABLE: "border-green-300 bg-green-50 text-green-900",
  OCCUPIED: "border-blue-300 bg-blue-100 text-blue-900",
  DIRTY: "border-orange-300 bg-orange-100 text-orange-900",
  CLEANING: "border-yellow-300 bg-yellow-100 text-yellow-900",
  // Diagonal stripes, so "out of service" differs from the others even without colour.
  OUT_OF_SERVICE:
    "border-red-300 bg-red-100 text-red-900 [background-image:repeating-linear-gradient(135deg,transparent_0_5px,rgba(180,35,24,0.14)_5px_7px)]",
};

type RoomBoardProps = {
  rooms: Room[];
};

export default function RoomBoard({ rooms }: RoomBoardProps) {
  // Group the rooms by floor. A Map remembers the order we add the floors in.
  const sorted = [...rooms].sort((a, b) =>
    a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }),
  );
  const floors = new Map<number | null, Room[]>();
  for (const room of sorted) {
    const list = floors.get(room.floor) ?? [];
    list.push(room);
    floors.set(room.floor, list);
  }
  const floorKeys = [...floors.keys()].sort((a, b) => (a ?? 999) - (b ?? 999));

  return (
    <div className="mb-4 space-y-2.5">
      {floorKeys.map((floor) => (
        <div key={floor ?? "none"} className="flex items-start gap-3">
          <p className="w-14 shrink-0 pt-3 text-xs font-semibold text-ink-soft">
            {floor === null ? "No floor" : `Floor ${floor}`}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {(floors.get(floor) ?? []).map((room) => (
              <li key={room.id}>
                <Link
                  to={`/rooms?status=${room.status}`}
                  aria-label={`Room ${room.roomNumber}: ${statusLabel(room.status)}`}
                  title={`Room ${room.roomNumber}: ${statusLabel(room.status)}`}
                  className={`grid h-11 w-14 place-items-center rounded-lg border text-sm font-semibold tabular-nums outline-none transition hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 ${TILE_COLORS[room.status]}`}
                >
                  {room.roomNumber}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
