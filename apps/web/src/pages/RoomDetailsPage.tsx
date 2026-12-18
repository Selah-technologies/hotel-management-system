import { useCallback } from "react";
import { useParams } from "react-router";
import { getRoomType } from "../api/rooms";
import { ButtonLink } from "../components/Button";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States";
import { Icon } from "../components/Icon";
import { RoomImage } from "../components/RoomImage";
import { SearchForm } from "../components/SearchForm";
import { useLoad } from "../hooks/useLoad";
import { formatMoney } from "../lib/formatMoney";

export function RoomDetailsPage() {
  const { id = "" } = useParams();
  // key={id}: opening another room remounts the child, so it starts clean.
  return <RoomDetails key={id} id={id} />;
}

function RoomDetails({ id }: { id: string }) {
  const loader = useCallback(() => getRoomType(id), [id]);
  const { data: room, loading, error, errorStatus, reload } = useLoad(loader);

  if (loading) return <LoadingBlock />;
  if (errorStatus === 404)
    return (
      <div className="px-4 py-16">
        <EmptyBlock title="Room not found">
          <ButtonLink to="/rooms" variant="secondary" className="mt-3">
            See all rooms
          </ButtonLink>
        </EmptyBlock>
      </div>
    );
  if (error || !room) return <ErrorBlock message={error ?? "Could not load this room."} onRetry={reload} />;

  const images = room.imageUrls.length ? room.imageUrls : [undefined];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          <RoomImage src={images[0]} alt={room.name} className="h-72 w-full rounded-xl sm:h-96" />
          {images.length > 1 ? (
            <div className="grid grid-cols-3 gap-3">
              {images.slice(1, 4).map((src, i) => (
                <RoomImage key={i} src={src} alt={`${room.name} photo ${i + 2}`} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          ) : null}
        </div>
        <div className="lg:col-span-2">
          <h1 className="text-4xl text-ink">{room.name}</h1>
          {room.description ? <p className="mt-3 text-ink-soft">{room.description}</p> : null}
          <ul className="mt-4 space-y-2 text-sm text-ink">
            <li className="flex items-center gap-2">
              <Icon name="users" size={16} /> Up to {room.maxAdults} adults, {room.maxChildren} children
            </li>
            {room.bedConfiguration ? (
              <li className="flex items-center gap-2">
                <Icon name="bed" size={16} /> {room.bedConfiguration}
              </li>
            ) : null}
          </ul>
          <p className="mt-5 text-sm text-ink-soft">
            from <strong className="text-2xl text-ink">{formatMoney(room.baseRate)}</strong> per night
          </p>
          {room.amenities.length ? (
            <>
              <h2 className="mb-2 mt-6 text-lg text-ink">Amenities</h2>
              <ul className="flex flex-wrap gap-2">
                {room.amenities.map((a) => (
                  <li key={a} className="rounded-full bg-accent-soft px-3 py-1 text-xs text-accent-dark">
                    {a}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
      <h2 className="mb-3 mt-10 text-2xl text-ink">Check your dates</h2>
      <SearchForm compact />
    </div>
  );
}
