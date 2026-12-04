import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { ApiError } from "../api/client";
import { listTasks } from "../api/housekeeping";
import { listRooms } from "../api/rooms";
import { checkIn, checkOut, listArrivals, listInHouse } from "../api/stays";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Button, { ButtonLink } from "../components/Button";
import Chevron from "../components/Chevron";
import KpiCard from "../components/KpiCard";
import type { KpiTone } from "../components/KpiCard";
import NavIcon from "../components/NavIcon";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import StatusBadge, { statusClasses, statusLabel } from "../components/StatusBadge";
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

// Solid colours for the bar and the small marks beside each status. The words and numbers
// are always shown too. "Other" is for a status the screen does not know (it should stay 0).
const ROOM_BAR_COLORS: Record<Room["status"], string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  DIRTY: "bg-orange-500",
  CLEANING: "bg-yellow-400",
  OUT_OF_SERVICE: "bg-red-500",
};

// A small label with a dot, for short facts like "Room ready".
function IndicatorPill({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

type ListTone = "blue" | "slate" | "red";
const LIST_TONES: Record<ListTone, string> = {
  blue: "bg-blue-100 text-blue-900",
  slate: "bg-slate-100 text-slate-900",
  red: "bg-red-100 text-red-900",
};

type RowAction = {
  label: string;
  variant: "primary" | "secondary";
  onClick: (id: string) => void;
};

type ReservationListProps = {
  title: string;
  tone: ListTone;
  icon: string; // the menu address whose icon we reuse
  state: LoadState<Reservation>;
  items: Reservation[];
  emptyText: string;
  meta: (reservation: Reservation) => { label: string; value: string };
  urgent?: boolean; // true for things that are late
  action?: RowAction | undefined; // missing when the user may not do this
  readiness?: ((reservation: Reservation) => ReactNode) | undefined;
  busyId: string | null;
};

// A short list of reservations (at most 5). Each row: room, guest and code, one labelled date,
// and (when allowed) the action for that guest.
function ReservationList({
  title,
  tone,
  icon,
  state,
  items,
  emptyText,
  meta,
  urgent,
  action,
  readiness,
  busyId,
}: ReservationListProps) {
  const count = state.error || state.data === null ? null : items.length;
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <span className={`grid size-7 place-items-center rounded-md ${LIST_TONES[tone]}`}>
          <NavIcon to={icon} />
        </span>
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
        <ul className="mt-1.5 divide-y divide-line">
          {items.slice(0, 5).map((item) => {
            const info = meta(item);
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                                <div className="w-24 shrink-0">
                  <RoomChip>{item.rooms.map((entry) => entry.room.roomNumber).join(", ")}</RoomChip>
                </div>
                <div className="min-w-0 flex-1 basis-36">
                  <Link
                    to={`/reservations/${item.id}`}
                    className="block truncate text-sm font-semibold text-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    {item.guest.fullName}
                  </Link>
                  <p className="truncate text-xs text-ink-soft">{item.code}</p>
                  {readiness ? <div className="mt-1">{readiness(item)}</div> : null}
                </div>
                <div>
                  <p className="text-xs text-ink-soft">{info.label}</p>
                  <p className={`text-sm ${urgent ? "font-semibold text-danger" : "text-ink"}`}>
                    {info.value}
                  </p>
                </div>
                {action ? (
                  <Button
                    size="sm"
                    variant={action.variant}
                    disabled={busyId !== null}
                    onClick={() => action.onClick(item.id)}
                  >
                    {busyId === item.id ? "Saving…" : action.label}
                  </Button>
                ) : null}
              </li>
            );
          })}
          {items.length > 5 && (
            <li className="pt-2 text-xs text-ink-soft">and {items.length - 5} more</li>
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

  // Convenience only: the backend decides what each user may read or do.
  const canSeeReservations = hasAnyPermission(user, ["reservations.view"]);
  const canSeeRooms = hasAnyPermission(user, ["rooms.view"]);
  const canSeeAllTasks = hasAnyPermission(user, ["housekeeping.view_all"]);
  const canSeeTasks = hasAnyPermission(user, ["housekeeping.view_all", "housekeeping.view_own"]);
  const canCheckIn = hasAnyPermission(user, ["stays.check_in"]);
  const canCheckOut = hasAnyPermission(user, ["stays.check_out"]);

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

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Check in or out right from the Dashboard, then refresh everything that can change.
  async function run(id: string, action: (reservationId: string) => Promise<void>) {
    setBusyId(id);
    setActionError(null);
    try {
      await action(id);
      arrivals.reload();
      inHouse.reload();
      rooms.reload();
      tasks.reload();
    } catch (err) {
      // Show the server's own message, for example "Room 205 is not ready (occupied)."
      setActionError(err instanceof ApiError ? err.message : "That did not work. Try again.");
    } finally {
      setBusyId(null);
    }
  }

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
  const knownTotal = ROOM_STATUSES.reduce((sum, status) => sum + roomCount(status), 0);
  const otherCount = roomTotal - knownTotal; // should always be 0; shown if it is not

  // A hint worked out from room statuses. The handbook rule is that check-in needs the room to be
  // AVAILABLE (error ROOM_NOT_READY), but the backend always decides. No rooms permission, no hint.
  const roomStatusByNumber = new Map(
    (rooms.data ?? []).map((room) => [room.roomNumber, room.status] as const),
  );
  function readinessOf(item: Reservation): ReactNode {
    if (!canSeeRooms || rooms.data === null) return null;
    const statuses = item.rooms.map((entry) => roomStatusByNumber.get(entry.room.roomNumber));
    if (statuses.some((status) => status === undefined)) return null; // an unknown room: say nothing
    const blocking = statuses.find((status) => status !== "AVAILABLE");
    if (blocking === undefined) {
      return (
        <IndicatorPill className="bg-green-100 text-green-900">
          {item.rooms.length > 1 ? "Rooms ready" : "Room ready"}
        </IndicatorPill>
      );
    }
    return (
      <IndicatorPill className={statusClasses(blocking)}>
        Not ready: {statusLabel(blocking)}
      </IndicatorPill>
    );
  }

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
      to: "/rooms?status=OCCUPIED",
    });
  }

  const checkInAction: RowAction | undefined = canCheckIn
    ? { label: "Check in", variant: "primary", onClick: (id) => void run(id, checkIn) }
    : undefined;
  const checkOutAction: RowAction | undefined = canCheckOut
    ? { label: "Check out", variant: "secondary", onClick: (id) => void run(id, checkOut) }
    : undefined;

  return (
    <div>
      <PageHeader title="Dashboard" description="What needs doing today." />
      <SampleDataNotice />

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      {kpis.length > 0 && (
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Two halves. Their edges line up with the 2nd/3rd edge of the four cards above. */}
      <div className="grid items-start gap-4 lg:grid-cols-2">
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
            <div className="space-y-5">
              <ReservationList
                title="Arriving today"
                tone="blue"
                icon="/reservations"
                state={arrivals}
                items={arrivals.data ?? []}
                emptyText="No one is arriving today."
                meta={(item) => ({
                  label: "Check-out date",
                  value: formatDate(latestCheckOut(item.rooms)),
                })}
                action={checkInAction}
                readiness={readinessOf}
                busyId={busyId}
              />
              <ReservationList
                title="Departing today"
                tone="slate"
                icon="/stays"
                state={inHouse}
                items={departing}
                emptyText="No one is departing today."
                meta={(item) => ({
                  label: "Check-out date",
                  value: formatDate(latestCheckOut(item.rooms)),
                })}
                action={checkOutAction}
                busyId={busyId}
              />
              <ReservationList
                title="Overdue check-outs"
                tone="red"
                icon="/stays"
                state={inHouse}
                items={overdue}
                emptyText="No overdue check-outs."
                meta={(item) => ({
                  label: "Was due out",
                  value: formatDate(latestCheckOut(item.rooms)),
                })}
                urgent
                action={checkOutAction}
                busyId={busyId}
              />
            </div>
          </Panel>
        )}

        {(canSeeRooms || canSeeTasks) && (
          <div className={`space-y-4 ${canSeeReservations ? "" : "lg:col-span-2"}`}>
            {canSeeRooms && (
              <Panel
                title="Rooms by status"
                action={
                  <ButtonLink to="/rooms" variant="secondary" size="sm">
                    All rooms
                  </ButtonLink>
                }
              >
                {rooms.error ? (
                  <p className="text-sm text-danger">{rooms.error}</p>
                ) : rooms.data === null ? (
                  <p className="text-sm text-ink-soft">Loading…</p>
                ) : (
                  <>
                    <div aria-hidden="true" className="mb-3 flex h-2.5 overflow-hidden rounded-full bg-sidebar">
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
                      {otherCount > 0 && (
                        <div className="bg-slate-400" style={{ width: `${(otherCount / roomTotal) * 100}%` }} />
                      )}
                    </div>
                    <ul className="-mx-2">
                      {ROOM_STATUSES.map((status) => (
                        <li key={status}>
                          <Link
                            to={`/rooms?status=${status}`}
                            className="group flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 outline-none hover:bg-sidebar focus-visible:ring-2 focus-visible:ring-ink"
                          >
                            <span className="flex items-center gap-2.5">
                              <span aria-hidden="true" className={`size-2.5 rounded-sm ${ROOM_BAR_COLORS[status]}`} />
                              <StatusBadge status={status} />
                            </span>
                            <span className="flex items-center gap-2">
                              <span className="text-sm font-semibold tabular-nums text-ink">
                                {roomCount(status)}
                              </span>
                              <Chevron className="size-4 text-ink-soft group-hover:text-ink" />
                            </span>
                          </Link>
                        </li>
                      ))}
                      {otherCount > 0 && (
                        <li className="flex items-center justify-between px-2 py-1.5 text-sm">
                          <span className="flex items-center gap-2.5 text-ink-soft">
                            <span aria-hidden="true" className="size-2.5 rounded-sm bg-slate-400" />
                            Other status
                          </span>
                          <span className="font-semibold tabular-nums text-ink">{otherCount}</span>
                        </li>
                      )}
                    </ul>
                    <p className="mt-2 flex items-center justify-between border-t border-line pt-2 text-sm">
                      <span className="text-ink-soft">Total rooms</span>
                      <span className="font-semibold tabular-nums text-ink">{roomTotal}</span>
                    </p>
                  </>
                )}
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
                      <li key={task.id} className="flex items-center gap-3 py-2">
                        <RoomChip>{task.room.roomNumber}</RoomChip>
                        <span className="flex-1 text-sm text-ink-soft">
                          {TASK_TYPE_LABELS[task.type]}
                        </span>
                        <TaskStatusBadge status={task.status} />
                      </li>
                    ))}
                    {openTasks.length > 5 && (
                      <li className="pt-2 text-xs text-ink-soft">and {openTasks.length - 5} more</li>
                    )}
                  </ul>
                )}
              </Panel>
            )}
          </div>
        )}
      </div>
    </div>
  );
}