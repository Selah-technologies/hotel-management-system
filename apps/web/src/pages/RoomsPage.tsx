import { listRoomTypes } from "../api/rooms";
import { PageHeader } from "../components/PageHeader";
import { RoomCard } from "../components/RoomCard";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States";
import { useLoad } from "../hooks/useLoad";

export function RoomsPage() {
  const rooms = useLoad(listRoomTypes);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title="Rooms" subtitle="Choose a room type. Add your dates to see what is free." />
      {rooms.loading ? <LoadingBlock /> : null}
      {rooms.error ? <ErrorBlock message={rooms.error} onRetry={rooms.reload} /> : null}
      {rooms.data && rooms.data.length === 0 ? <EmptyBlock title="No rooms to show yet" /> : null}
      {rooms.data ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.data.map((r) => (
            <RoomCard key={r.id} room={r} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
