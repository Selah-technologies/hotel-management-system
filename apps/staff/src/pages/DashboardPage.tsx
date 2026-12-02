import { useCallback } from "react";
import { Link } from "react-router";
import { listTasks } from "../api/housekeeping";
import { listRooms } from "../api/rooms";
import { listArrivals, listInHouse } from "../api/stays";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import SampleDataNotice from "../components/SampleDataNotice";
import StatPanel from "../components/StatPanel";
import StatusBadge from "../components/StatusBadge";
import TaskStatusBadge from "../components/TaskStatusBadge";
import { useLoad } from "../hooks/useLoad";
import { formatDate } from "../lib/formatDate";
import { latestCheckOut } from "../lib/stayDates";
import { todayIso } from "../lib/today";
import { TASK_TYPE_LABELS } from "../types/housekeeping";
import type { HousekeepingTask } from "../types/housekeeping";
import type { Reservation } from "../types/reservations";
import { ROOM_STATUSES } from "../types/rooms";
import type { Room } from "../types/rooms";

type LoadState<T> = { data: T[] | null; loading: boolean; error: string | null };

// Turns a loading state into the text shown in the dark panel. T means "any kind of item".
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

type ReservationListProps = {
  title: string;
  state: LoadState<Reservation>;
  items: Reservation[];
  emptyText: string;
  note: (reservation: Reservation) => string;
};

// A short list of reservations (at most 5), each linking to its detail page.
function ReservationList({ title, state, items, emptyText, note }: ReservationListProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {state.error ? (
        <p className="mt-1 text-sm text-danger">{state.error}</p>
      ) : state.data === null ? (
        <p className="mt-1 text-sm text-ink-soft">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-1 text-sm text-ink-soft">{emptyText}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line text-sm">
          {items.slice(0, 5).map((item) => (
            <li key={item.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span>
                <Link
                  to={`/reservations/${item.id}`}
                  className="font-semibold text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  {item.code}
                </Link>{" "}
                <span className="text-ink">{item.guest.fullName}</span>
              </span>
              <span className="text-ink-soft">{note(item)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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
  // We do not ask the API for things this user may not see. useCallback keeps each loader
  // the same function between renders (see the reservation detail page).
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
  const departsToday = (items: Reservation[]) =>
    items.filter((item) => latestCheckOut(item.rooms) === today);
  const overdue = (inHouse.data ?? []).filter((item) => {
    const out = latestCheckOut(item.rooms);
    return out !== "" && out < today;
  });
  const openTasks = (tasks.data ?? []).filter(isOpenTask);
  const roomCount = (status: Room["status"]) =>
    (rooms.data ?? []).filter((room) => room.status === status).length;

  // Only the numbers this role may see.
  const stats: { label: string; value: string; note?: string }[] = [];
  if (canSeeReservations) {
    stats.push({ label: "Arrivals today", ...statValue(arrivals, (items) => items.length) });
    stats.push({
      label: "Departures today",
      ...statValue(inHouse, (items) => departsToday(items).length),
    });
  }
  if (canSeeTasks) {
    stats.push({
      label: canSeeAllTasks ? "Rooms to clean" : "My cleaning tasks",
      ...statValue(tasks, (items) => items.filter(isOpenTask).length),
    });
  }

  return (
    <div>
      <PageHeader title="Dashboard" description={`What needs doing today, ${formatDate(today)}.`} />
      <SampleDataNotice />

      <div className="grid gap-4 md:grid-cols-2">
        {stats.length > 0 && <StatPanel label="Today at a glance" stats={stats} />}

        <Panel title="Needs attention">
          <div className="space-y-6">
            {canSeeReservations && (
              <>
                <ReservationList
                  title="Arriving today"
                  state={arrivals}
                  items={arrivals.data ?? []}
                  emptyText="No one is arriving today."
                  note={(item) => `Room ${item.rooms.map((entry) => entry.room.roomNumber).join(", ")}`}
                />
                <ReservationList
                  title="Overdue departures"
                  state={inHouse}
                  items={overdue}
                  emptyText="No overdue departures."
                  note={(item) => `Was due out ${formatDate(latestCheckOut(item.rooms))}`}
                />
                {canCheckIn && (
                  <Link to="/stays" className="inline-block text-sm text-ink underline">
                    Open Check-in / out
                  </Link>
                )}
              </>
            )}

            {canSeeTasks && (
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  {canSeeAllTasks ? "Rooms to clean" : "My cleaning tasks"}
                </h3>
                {tasks.error ? (
                  <p className="mt-1 text-sm text-danger">{tasks.error}</p>
                ) : tasks.data === null ? (
                  <p className="mt-1 text-sm text-ink-soft">Loading…</p>
                ) : openTasks.length === 0 ? (
                  <p className="mt-1 text-sm text-ink-soft">Nothing to clean right now.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-line text-sm">
                    {openTasks.slice(0, 5).map((task) => (
                      <li key={task.id} className="flex items-center justify-between gap-2 py-2">
                        <span>
                          <span className="font-semibold text-ink">Room {task.room.roomNumber}</span>{" "}
                          <span className="text-ink-soft">{TASK_TYPE_LABELS[task.type]}</span>
                        </span>
                        <TaskStatusBadge status={task.status} />
                      </li>
                    ))}
                  </ul>
                )}
                <Link to="/housekeeping" className="mt-2 inline-block text-sm text-ink underline">
                  Open Housekeeping
                </Link>
              </div>
            )}
          </div>
        </Panel>

        {canSeeRooms && (
          <Panel title="Rooms by status">
            {rooms.error ? (
              <p className="text-sm text-danger">{rooms.error}</p>
            ) : rooms.data === null ? (
              <p className="text-sm text-ink-soft">Loading…</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {ROOM_STATUSES.map((status) => (
                  <li key={status} className="flex items-center justify-between">
                    <StatusBadge status={status} />
                    <span className="font-semibold text-ink">{roomCount(status)}</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/rooms" className="mt-3 inline-block text-sm text-ink underline">
              See all rooms
            </Link>
          </Panel>
        )}
      </div>
    </div>
  );
}