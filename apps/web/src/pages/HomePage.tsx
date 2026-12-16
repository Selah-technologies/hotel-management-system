import { ButtonLink } from "../components/Button";
import { ErrorBlock, LoadingBlock } from "../components/States";
import { Icon } from "../components/Icon";
import { RoomCard } from "../components/RoomCard";
import { SearchForm } from "../components/SearchForm";
import { CONTENT_CONFIRMED, HERO_IMAGE_URL, HOTEL_NAME } from "../config";
import { FACILITIES } from "../content/hotelContent";
import { listRoomTypes } from "../api/rooms";
import { useLoad } from "../hooks/useLoad";

export function HomePage() {
  const rooms = useLoad(listRoomTypes);
  return (
    <>
      <section
        className="relative bg-night text-white"
        style={HERO_IMAGE_URL ? { backgroundImage: `linear-gradient(rgba(20,20,28,.65),rgba(20,20,28,.65)),url(${HERO_IMAGE_URL})`, backgroundSize: "cover" } : undefined}
      >
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:pt-24">
          <p className="mb-3 text-sm uppercase tracking-widest text-accent-soft">Stay with us</p>
          <h1 className="max-w-2xl text-4xl sm:text-5xl">Welcome to {HOTEL_NAME}</h1>
          <p className="mt-4 max-w-xl text-night-soft">Pick your dates and see which rooms are free.</p>
          <div className="mt-6">
            <ButtonLink to="/rooms" variant="secondary">
              Explore rooms
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-14 max-w-6xl px-4">
        <SearchForm />
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-6 text-3xl text-ink">Our rooms</h2>
        {rooms.loading ? <LoadingBlock /> : null}
        {rooms.error ? <ErrorBlock message={rooms.error} onRetry={rooms.reload} /> : null}
        {rooms.data ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.data.slice(0, 3).map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-6 text-3xl text-ink">Facilities &amp; services</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {FACILITIES.map((f) => (
              <li key={f.name} className="flex flex-col items-center gap-2 rounded-xl border border-line p-6 text-ink">
                <Icon name={f.icon} size={28} className="text-accent-dark" />
                <span className="text-sm font-medium">
                  {f.name}
                  {CONTENT_CONFIRMED ? "" : "*"}
                </span>
              </li>
            ))}
          </ul>
          {CONTENT_CONFIRMED ? null : <p className="mt-3 text-xs text-ink-soft">* examples only — TO BE CONFIRMED WITH HOTEL</p>}
        </div>
      </section>
    </>
  );
}
