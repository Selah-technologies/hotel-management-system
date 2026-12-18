import { Link } from "react-router";
import { formatMoney } from "../lib/formatMoney";
import type { RoomType } from "../types/roomTypes";
import { ButtonLink } from "./Button";
import { Icon } from "./Icon";
import { RoomImage } from "./RoomImage";

// Card for the Home and Rooms pages. "from" price = the room type's base rate (display only).
export function RoomCard({ room }: { room: RoomType }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
      <Link to={`/rooms/${room.id}`} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden">
        <RoomImage src={room.imageUrls[0]} alt={room.name} className="h-52 w-full transition duration-500 group-hover:scale-105" />
        <span className="absolute right-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          from {formatMoney(room.baseRate)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-2xl text-ink">{room.name}</h3>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="users" size={15} /> up to {room.maxAdults} adults
          </span>
          {room.bedConfiguration ? (
            <span className="inline-flex items-center gap-1.5">
              <Icon name="bed" size={15} /> {room.bedConfiguration}
            </span>
          ) : null}
        </p>
        {room.amenities.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 3).map((a) => (
              <li key={a} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent-dark">
                {a}
              </li>
            ))}
          </ul>
        ) : null}
        <ButtonLink to={`/rooms/${room.id}`} variant="secondary" className="mt-auto">
          View room
        </ButtonLink>
      </div>
    </article>
  );
}
