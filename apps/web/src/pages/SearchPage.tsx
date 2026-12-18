import { useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { searchAvailability } from "../api/rooms";
import { ButtonLink } from "../components/Button";
import { Icon } from "../components/Icon";
import { RoomImage } from "../components/RoomImage";
import { SearchForm } from "../components/SearchForm";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "../components/States";
import { StepsBar } from "../components/StepsBar";
import { Alert } from "../components/Alert";
import { useLoad } from "../hooks/useLoad";
import { addDays, nightsBetween, readStay, validateStay, type StayInput } from "../lib/dates";
import { formatShortDate } from "../lib/formatDate";
import { formatMoney } from "../lib/formatMoney";
import type { AvailableRoomType } from "../types/availability";

export function SearchPage() {
  const [params] = useSearchParams();
  const stay = readStay(params);
  const problems = validateStay(stay);
  const key = `${stay.checkIn}|${stay.checkOut}|${stay.adults}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <StepsBar current="room" />
      <h1 className="mb-5 mt-6 text-3xl text-ink">Available rooms</h1>
      {Object.keys(problems).length > 0 ? (
        <div className="space-y-4">
          <Alert tone="warning">Please choose valid dates and number of guests.</Alert>
          <SearchForm initial={stay} compact />
        </div>
      ) : (
        <Results key={key} stay={stay} />
      )}
    </div>
  );
}

function Results({ stay }: { stay: StayInput }) {
  const loader = useCallback(
    () => searchAvailability({ checkIn: stay.checkIn, checkOut: stay.checkOut, adults: Number(stay.adults) }),
    [stay.checkIn, stay.checkOut, stay.adults],
  );
  const { data, loading, error, reload } = useLoad(loader);
  const nights = nightsBetween(stay.checkIn, stay.checkOut);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
        <p className="flex items-center gap-2 text-sm text-ink">
          <Icon name="calendar" size={18} />
          <span>
            <strong>Available:</strong> {formatShortDate(stay.checkIn)} → {formatShortDate(stay.checkOut)} · {nights} night
            {nights === 1 ? "" : "s"} · {stay.adults} guest{stay.adults === "1" ? "" : "s"}
          </span>
        </p>
        <Link to="/" className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-paper">
          Change dates
        </Link>
      </div>

      {loading ? <LoadingBlock label="Checking availability…" /> : null}
      {error ? <ErrorBlock message={error} onRetry={reload} /> : null}

      {data && data.length === 0 ? (
        <EmptyBlock title="No rooms are available for these dates">
          Try other dates, for example:
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {[1, 3, 7].map((shift) => {
              const next: StayInput = {
                ...stay,
                checkIn: addDays(stay.checkIn, shift),
                checkOut: addDays(stay.checkOut, shift),
              };
              return (
                <ButtonLink
                  key={shift}
                  variant="secondary"
                  to={`/search?checkIn=${next.checkIn}&checkOut=${next.checkOut}&adults=${next.adults}`}
                >
                  {formatShortDate(next.checkIn)} → {formatShortDate(next.checkOut)}
                </ButtonLink>
              );
            })}
          </div>
        </EmptyBlock>
      ) : null}

      {data && data.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.map((line) => (
            <ResultCard key={line.roomType.id} line={line} stay={stay} />
          ))}
        </div>
      ) : null}

      <p className="mt-8 text-xs text-ink-soft">
        Rooms with an overlapping reservation or a maintenance block are not shown.
      </p>
    </>
  );
}

function ResultCard({ line, stay }: { line: AvailableRoomType; stay: StayInput }) {
  const t = line.roomType;
  const bookUrl = `/book?type=${encodeURIComponent(t.id)}&checkIn=${stay.checkIn}&checkOut=${stay.checkOut}&adults=${stay.adults}`;
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white sm:flex-row">
      <RoomImage src={t.imageUrls[0]} alt={t.name} className="h-40 w-full sm:h-auto sm:w-44" />
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h2 className="text-xl text-ink">{t.name}</h2>
        <p className="text-sm text-ink-soft">
          {[t.bedConfiguration, `${t.maxAdults} adults`].filter(Boolean).join(" · ")}
        </p>
        <p className="text-sm font-medium text-success">
          {line.roomsLeft} room{line.roomsLeft === 1 ? "" : "s"} left
        </p>
        <p className="text-sm text-ink-soft">{formatMoney(line.nightlyRate)} per night</p>
        <p className="text-ink">
          Total: <strong className="text-lg">{formatMoney(line.total)}</strong>
        </p>
        <ButtonLink to={bookUrl} variant="accent" className="mt-2">
          Book this room
        </ButtonLink>
      </div>
    </article>
  );
}
