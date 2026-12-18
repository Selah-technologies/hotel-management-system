import { Link } from "react-router";
import { formatMoney } from "../lib/formatMoney";
import type { RoomType } from "../types/roomTypes";
import { ButtonLink } from "./Button";
import { Icon } from "./Icon";
import { RoomImage } from "./RoomImage";

// Card for the Home and Rooms pages. "from" price = the room type's base rate (display only).
export function RoomCard({ room }: { room: RoomType }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <Link to={`/rooms/${room.id}`} tabIndex={-1} aria-hidden="true">
        <RoomImage src={room.imageUrls[0]} alt={room.name} className="h-44 w-full" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-xl text-ink">{room.name}</h3>
        <p className="flex items-center gap-3 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Icon name="users" size={15} /> up to {room.maxAdults} adults
          </span>
          {room.bedConfiguration ? (
            <span className="inline-flex items-center gap-1">
              <Icon name="bed" size={15} /> {room.bedConfiguration}
            </span>
          ) : null}
        </p>
        <p className="mt-auto pt-2 text-sm text-ink-soft">
          from <strong className="text-lg text-ink">{formatMoney(room.baseRate)}</strong> per night
        </p>
        <ButtonLink to={`/rooms/${room.id}`} variant="secondary">
          View
        </ButtonLink>
      </div>
    </article>
  );
}
