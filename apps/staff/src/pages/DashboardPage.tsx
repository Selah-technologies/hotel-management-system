import { useCallback } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { listTasks } from "../api/housekeeping";
import { listRooms } from "../api/rooms";
import { listArrivals, listInHouse } from "../api/stays";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import { ButtonLink } from "../components/Button";
import KpiCard from "../components/KpiCard";
import type { KpiTone } from "../components/KpiCard";
import NavIcon from "../components/NavIcon";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import SampleDataNotice from "../components/SampleDataNotice";
import StatusBadge from "../components/StatusBadge";
import TaskStatusBadge from "../components/TaskStatusBadge";
import { useLoad } from "../hooks/useLoad";
import { describeGuests } from "../lib/describeGuests";
import { formatDate } from "../lib/formatDate";
import { latestCheckOut } from "../lib/stayDates";
import { todayIso } from "../lib/today";
import { TASK_TYPE_LABELS } from "../types/housekeeping";
import type { HousekeepingTask } from "../types/housekeeping";
import type { Reservation } from "../types/reservations";
import { ROOM_STATUSES } from "../types/rooms";
import type { Room } from "../types/rooms";

type LoadState<T> = { data: T[] | null; loading: boolean; error: string | null };

// Turns a loading state into the number shown on a card. T means "any kind of item".
function statValue<T>(
  state: LoadState<T>,
  compute: (items: T[]) => number,
): { value: string; note?: string } {
  if (state.error) return { value: "—", note: "Could not load" };
  if (state.data === null) return { value: "…", note: "Loading" };
  return { value: String(compute(state.data)) };
}

const isOpenTask = (task: HousekeepingTask) =>
  task.status === "PENDING" || task.status === "IN_PROGRESS";

// Solid colours for the bar only. The list under the bar always shows the words and numbers.
const ROOM_BAR_COLORS: Record<Room["status"], string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  DIRTY: "bg-orange-500",
  CLEANING: "bg-yellow-400",
  OUT_OF_SERVICE: "bg-red-500",
};

// The small box that shows a room number.
function RoomChip({ children }: { children: ReactNode }) {
  return (
    <span className="grid min-w-12 shrink-0 place-items-center rounded-md border border-line bg-white px-2 py-1 text-sm font-semibold tabular-nums text-ink">
      {children}
    </span>
  );
}

type ReservationListProps = {
  title: string;
  state: LoadState<Reservation>;
  items: Reservation[];
  emptyText: string;
  note: (reservation: Reservation) => string;
  urgent?: boolean; // true for things that are late
};

// A short list of reservations (at most 5), each row linking to its detail page.
function ReservationList({ title, state, items, emptyText, note, urgent }: ReservationListProps) {
  const count = state.error || state.data === null ? null : items.length;
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        {title}
        {count !== null && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              urgent && count > 0 ? "bg-red-100 text-red-900" : "bg-sidebar text-ink-soft"
            }`}
          >
            {count}
          </span>
        )}
      </h3>
      {state.error ? (
        <p className="mt-2 text-sm text-danger">{state.error}</p>
      ) : state.data === null ? (
        <p className="mt-2 text-sm text-ink-soft">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">{emptyText}</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {items.slice(0, 5).map((item) => (
            <li key={item.id}>
              <Link
                to={`/reservations/${item.id}`}
                className="flex items-center gap-3 rounded-lg px-2 py-2 outline-none hover:bg-sidebar focus-visible:ring-2 focus-visible:ring-ink"
              >
                <RoomChip>{item.rooms.map((entry) => entry.room.roomNumber).join(", ")}</RoomChip>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {item.guest.fullName}
                  </span>
                  <span className="block truncate text-xs text-ink-soft">{item.code}</span>
                </span>
                <span
                  className={`shrink-0 text-xs ${urgent ? "font-semibold text-danger" : "text-ink-soft"}`}
                >
                  {note(item)}
                </span>
              </Link>
            </li>
          ))}
          {items.length > 5 && (
            <li className="px-2 pt-1 text-xs text-ink-soft">and {items.length - 5} more</li>
          )}
        </ul>
      )}
    </div>
  );
}

type Kpi = {
  label: string;
  value: string;
  note?: string | undefined;
  tone: KpiTone;
  icon: string; // the menu address whose icon we reuse
  to: string;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const today = todayIso();

  // Convenience only: the backend decides what each user may read.
  const canSeeReservations = hasAnyPermission(user, ["reservations.view"]);
  const canSeeRooms = hasAnyPermission(user, ["rooms.view"]);
  const canSeeAllTasks = hasAnyPermission(user, ["housekeeping.view_all"]);
  const canSeeTasks = hasAnyPermission(user, ["housekeeping.view_all", "housekeeping.view_own"]);
  const canCheckIn = hasAnyPermission(user, ["stays.check_in"]);

  // Hooks cannot be called "only sometimes", so each loader itself decides whether to ask.
  // useCallback keeps each loader the same function between renders.
  const loadArrivals = useCallback(
    () => (canSeeReservations ? listArrivals(today) : Promise.resolve<Reservation[]>([])),
    [canSeeReservations, today],
  );
  const loadInHouse = useCallback(
    () => (canSeeReservations ? listInHouse() : Promise.resolve<Reservation[]>([])),
    [canSeeReservations],
  );
  const loadTasks = useCallback(
    () => (canSeeTasks ? listTasks() : Promise.resolve<HousekeepingTask[]>([])),
    [canSeeTasks],
  );
  const loadRooms = useCallback(
    () => (canSeeRooms ? listRooms() : Promise.resolve<Room[]>([])),
    [canSeeRooms],
  );

  const arrivals = useLoad(loadArrivals);
  const inHouse = useLoad(loadInHouse);
  const tasks = useLoad(loadTasks);
  const rooms = useLoad(loadRooms);

  // Worked out from the loaded data on every render, not stored in state.
  const departing = (inHouse.data ?? []).filter((item) => latestCheckOut(item.rooms) === today);
  const overdue = (inHouse.data ?? []).filter((item) => {
    const out = latestCheckOut(item.rooms);
    return out !== "" && out < today;
  });
  const openTasks = (tasks.data ?? []).filter(isOpenTask);
  const roomTotal = rooms.data?.length ?? 0;
  const roomCount = (status: Room["status"]) =>
    (rooms.data ?? []).filter((room) => room.status === status).length;

  // Only the cards this role may see.
  const frontDeskLink = canCheckIn ? "/stays" : "/reservations";
  const kpis: Kpi[] = [];
  if (canSeeReservations) {
    kpis.push({
      label: "Arrivals today",
      ...statValue(arrivals, (items) => items.length),
      tone: "blue",
      icon: "/reservations",
      to: frontDeskLink,
    });
    kpis.push({
      label: "Departures today",
      ...statValue(inHouse, (items) =>
        items.filter((item) => latestCheckOut(item.rooms) === today).length,
      ),
      tone: "slate",
      icon: "/stays",
      to: frontDeskLink,
    });
  }
  if (canSeeTasks) {
    kpis.push({
      label: canSeeAllTasks ? "Rooms to clean" : "My cleaning tasks",
      ...statValue(tasks, (items) => items.filter(isOpenTask).length),
      tone: "orange",
      icon: "/housekeeping",
      to: "/housekeeping",
    });
  }
  if (canSeeRooms) {
    const occupied = roomCount("OCCUPIED");
    const percent = roomTotal === 0 ? 0 : Math.round((occupied / roomTotal) * 100);
    kpis.push({
      label: "Rooms occupied",
      ...(rooms.error
        ? { value: "—", note: "Could not load" }
        : rooms.data === null
          ? { value: "…", note: "Loading" }
          : { value: `${occupied}/${roomTotal}`, note: `${percent}% of rooms` }),
      tone: "green",
      icon: "/rooms",
      to: "/rooms",
    });
  }

  return (
    <div>
      <PageHeader title="Dashboard" description={`What needs doing today, ${formatDate(today)}.`} />
      <SampleDataNotice />

      {kpis.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <KpiCard
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              note={kpi.note}
              tone={kpi.tone}
              icon={<NavIcon to={kpi.icon} />}
              to={kpi.to}
            />
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`space-y-4 ${canSeeRooms ? "lg:col-span-2" : "lg:col-span-3"}`}>
          {canSeeReservations && (
            <Panel
              title="Front desk"
              action={
                canCheckIn ? (
                  <ButtonLink to="/stays" variant="secondary" size="sm">
                    Open check-in / out
                  </ButtonLink>
                ) : undefined
              }
            >
              <div className="space-y-6">
                <ReservationList
                  title="Arriving today"
                  state={arrivals}
                  items={arrivals.data ?? []}
                  emptyText="No one is arriving today."
                  note={(item) => `Until ${formatDate(latestCheckOut(item.rooms))}`}
                />
                <ReservationList
                  title="Departing today"
                  state={inHouse}
                  items={departing}
                  emptyText="No one is departing today."
                  note={(item) => describeGuests(item.adults, item.children)}
                />
                <ReservationList
                  title="Overdue departures"
                  state={inHouse}
                  items={overdue}
                  emptyText="No overdue departures."
                  note={(item) => `Due out ${formatDate(latestCheckOut(item.rooms))}`}
                  urgent
                />
              </div>
            </Panel>
          )}

          {canSeeTasks && (
            <Panel
              title={canSeeAllTasks ? "Rooms to clean" : "My cleaning tasks"}
              action={
                <ButtonLink to="/housekeeping" variant="secondary" size="sm">
                  Open housekeeping
                </ButtonLink>
              }
            >
              {tasks.error ? (
                <p className="text-sm text-danger">{tasks.error}</p>
              ) : tasks.data === null ? (
                <p className="text-sm text-ink-soft">Loading…</p>
              ) : openTasks.length === 0 ? (
                <p className="text-sm text-ink-soft">Nothing to clean right now.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {openTasks.slice(0, 5).map((task) => (
                    <li key={task.id} className="flex items-center gap-3 py-2.5">
                      <RoomChip>{task.room.roomNumber}</RoomChip>
                      <span className="flex-1 text-sm text-ink-soft">
                        {TASK_TYPE_LABELS[task.type]}
                      </span>
                      <TaskStatusBadge status={task.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>

        {canSeeRooms && (
          <Panel
            title="Rooms by status"
            action={
              <ButtonLink to="/rooms" variant="secondary" size="sm">
                See all rooms
              </ButtonLink>
            }
          >
            {rooms.error ? (
              <p className="text-sm text-danger">{rooms.error}</p>
            ) : rooms.data === null ? (
              <p className="text-sm text-ink-soft">Loading…</p>
            ) : (
              <>
                <div aria-hidden="true" className="mb-4 flex h-2.5 overflow-hidden rounded-full bg-sidebar">
                  {ROOM_STATUSES.map((status) => {
                    const count = roomCount(status);
                    return count === 0 ? null : (
                      <div
                        key={status}
                        className={ROOM_BAR_COLORS[status]}
                        style={{ width: `${(count / roomTotal) * 100}%` }}
                      />
                    );
                  })}
                </div>
                <ul className="space-y-2.5 text-sm">
                  {ROOM_STATUSES.map((status) => (
                    <li key={status} className="flex items-center justify-between">
                      <StatusBadge status={status} />
                      <span className="font-semibold tabular-nums text-ink">{roomCount(status)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}