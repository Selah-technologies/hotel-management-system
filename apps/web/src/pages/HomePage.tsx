import { listRoomTypes } from "../api/rooms";
import { ButtonLink } from "../components/Button";
import { Icon } from "../components/Icon";
import { Photo } from "../components/Photo";
import { RoomCard } from "../components/RoomCard";
import { SearchForm } from "../components/SearchForm";
import { ErrorBlock, LoadingBlock } from "../components/States";
import { CONTENT_CONFIRMED, HERO_IMAGE_URL, HOTEL_NAME, ONLINE_PAYMENT_ENABLED } from "../config";
import { FACILITIES } from "../content/hotelContent";
import { useLoad } from "../hooks/useLoad";

const STEPS = [
  { title: "Pick your dates", text: "Choose check-in, check-out and how many guests." },
  { title: "Choose a room", text: "See what is free and the total price for your stay." },
  { title: "Confirm", text: "Create a free account and confirm in one screen." },
  { title: "Pay online", text: "Pay with Telebirr or CBE Birr. Your reservation code is ready at once." },
];

export function HomePage() {
  const rooms = useLoad(listRoomTypes);
  const steps = ONLINE_PAYMENT_ENABLED ? STEPS : STEPS.slice(0, 3);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-white">
        <Photo src={HERO_IMAGE_URL} alt="" variant="hero" className="absolute inset-0 -z-10 h-full w-full" />
        {HERO_IMAGE_URL ? <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/90 via-night/60 to-night/20" /> : null}
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-20 sm:pt-28">
          <p className="fade-up mb-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-accent-soft">
            <span className="h-px w-8 bg-accent" /> Stay with us
          </p>
          <h1 className="fade-up max-w-3xl text-4xl leading-[1.1] sm:text-6xl">Welcome to {HOTEL_NAME}</h1>
          <p className="fade-up mt-5 max-w-xl text-lg text-night-soft">
            Pick your dates, see which rooms are free, and book in minutes.
          </p>
          <div className="fade-up mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/rooms" variant="accent">
              Explore rooms
            </ButtonLink>
            <ButtonLink to="/facilities" variant="ghost" className="text-white hover:bg-white/10">
              Facilities
            </ButtonLink>
          </div>
        </div>
      </section>

      <div id="search" className="relative z-10 mx-auto -mt-16 max-w-6xl px-4">
        <SearchForm />
      </div>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-xs uppercase tracking-[0.25em] text-accent-dark">Rooms</p>
        <h2 className="mb-8 mt-2 text-3xl text-ink sm:text-4xl">Our rooms</h2>
        {rooms.loading ? <LoadingBlock /> : null}
        {rooms.error ? <ErrorBlock message={rooms.error} onRetry={rooms.reload} /> : null}
        {rooms.data ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.data.slice(0, 3).map((r) => (
              <RoomCard key={r.id} room={r} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-xs uppercase tracking-[0.25em] text-accent-dark">Facilities</p>
          <h2 className="mb-8 mt-2 text-3xl text-ink sm:text-4xl">Facilities &amp; services</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {FACILITIES.map((f) => (
              <li
                key={f.name}
                className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-paper p-7 text-ink transition motion-safe:hover:-translate-y-0.5 hover:border-accent"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent-dark">
                  <Icon name={f.icon} size={24} />
                </span>
                <span className="text-sm font-medium">
                  {f.name}
                  {CONTENT_CONFIRMED ? "" : "*"}
                </span>
              </li>
            ))}
          </ul>
          {CONTENT_CONFIRMED ? null : <p className="mt-4 text-xs text-ink-soft">* examples only — TO BE CONFIRMED WITH HOTEL</p>}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-xs uppercase tracking-[0.25em] text-accent-dark">How it works</p>
        <h2 className="mb-8 mt-2 text-3xl text-ink sm:text-4xl">Book in {steps.length} simple steps</h2>
        <ol className={`grid gap-5 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-white p-6">
              <span className="font-serif text-4xl text-accent">{i + 1}</span>
              <h3 className="mt-2 text-lg text-ink">{s.title}</h3>
              <p className="mt-1 text-sm text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-night text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14">
          <div>
            <h2 className="text-3xl">Ready to book your stay?</h2>
            {ONLINE_PAYMENT_ENABLED ? <p className="mt-2 text-night-soft">Pay online with Telebirr or CBE Birr.</p> : null}
          </div>
          <ButtonLink to="/rooms" variant="accent">
            See rooms and prices
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
