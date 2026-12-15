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
import KpiCard from "../components/KpiCard";
import type { KpiTone } from "../components/KpiCard";
import NavIcon from "../components/NavIcon";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import RoomBoard from "../components/RoomBoard";
import RoomChip from "../components/RoomChip";
import SampleDataNotice from "../components/SampleDataNotice";
import { statusClasses, statusLabel } from "../components/StatusBadge";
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

// "Good morning", "Good afternoon" or "Good evening", from the browser's clock.
function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

// ["2 arrivals", "1 departure", "5 rooms to clean"] becomes "2 arrivals, 1 departure and 5 rooms to clean".
function joinParts(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

// Solid colours for the bar and the small marks beside each status. The words and numbers
// are always shown too. "Other" is for a status the screen does not know (it should stay 0).
const ROOM_BAR_COLORS: Record<Room["status"], string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  DIRTY: "bg-orange-500",
  CLEANING: "bg-yellow-400",
  OUT_OF_SERVICE: "bg-red-500",
};

// How many rows each short list shows before "and N more".
const FRONT_DESK_ROWS = 5;
const CLEANING_ROWS = 3; // beside other panels
const MY_TASKS_ROWS = 6; // STEP 57: the cleaner's main list gets more room

// A small label with a dot, used only for a problem such as "Not ready: Dirty".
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

type RowAction = {
  label: string;
  variant: "primary" | "secondary";
  onClick: (id: string) => void;
};

type ReservationRowsProps = {
  state: LoadState<Reservation>;
  items: Reservation[];
  emptyText: string;
  detail?: ((reservation: Reservation) => string) | undefined; // one short line, for example "Out Dec 8, 2026"
  urgent?: boolean; // true for things that are late
  action?: RowAction | undefined; // missing when the user may not do this
  problem?: ((reservation: Reservation) => ReactNode) | undefined; // shown only when something is wrong
  busyId: string | null;
};

// A short list of reservations (at most 5). Each row: room, guest, one short date line,
// a problem tag when there is one, and (when allowed) the action for that guest.
function ReservationRows({
  state,
  items,
  emptyText,
  detail,
  urgent,
  action,
  problem,
  busyId,
}: ReservationRowsProps) {
  if (state.error) return <p className="text-sm text-danger">{state.error}</p>;
  if (state.data === null) return <p className="text-sm text-ink-soft">Loading…</p>;
  if (items.length === 0) return <p className="text-sm text-ink-soft">{emptyText}</p>;

  return (
    <ul className="divide-y divide-line">
      {items.slice(0, FRONT_DESK_ROWS).map((item) => {
        const info = detail ? detail(item) : null;
        const note = problem ? problem(item) : null;
        return (
          <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
            <div className="w-20 shrink-0">
              <RoomChip>{item.rooms.map((entry) => entry.room.roomNumber).join(", ")}</RoomChip>
            </div>
            <div className="min-w-0 flex-1 basis-36">
              <Link
                to={`/reservations/${item.id}`}
                className="block truncate text-sm font-semibold text-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
              >
                {item.guest.fullName}
              </Link>
              {note ? <div className="mt-1">{note}</div> : null}
            </div>
            {info ? (
              <p className={`text-sm ${urgent ? "font-semibold text-danger" : "text-ink-soft"}`}>{info}</p>
            ) : null}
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
      {items.length > FRONT_DESK_ROWS && (
        <li className="pt-2 text-xs text-ink-soft">and {items.length - FRONT_DESK_ROWS} more</li>
      )}
    </ul>
  );
}

type TabButtonProps = {
  label: string;
  count: number | null; // null while loading or after an error
  active: boolean;
  onClick: () => void;
};

// A button that switches the list. aria-pressed tells screen readers which one is on.
function TabButton({ label, count, active, onClick }: TabButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
        active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:bg-black/5"
      }`}
    >
      {label}
      {count !== null && (
        <span
          className={`rounded-full px-2 text-xs ${active ? "bg-white/20 text-white" : "bg-sidebar text-ink-soft"}`}
        >
          {count}
        </span>
      )}
    </button>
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

type FrontDeskTab = "arriving" | "departing";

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

  // STEP 57: the layout follows the person's job. Permissions alone cannot say it, because
  // an Admin also has the check-in permission. This only decides what is shown first.
  // The permission checks above still decide who can press which button.
  const showFrontDesk = canSeeReservations && user?.role === "RECEPTIONIST";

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

  const [tab, setTab] = useState<FrontDeskTab>("arriving");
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
  const arrivalsCount = arrivals.error || arrivals.data === null ? null : arrivals.data.length;
  const departingCount = inHouse.error || inHouse.data === null ? null : departing.length;
  const openTasks = (tasks.data ?? []).filter(isOpenTask);
  const roomTotal = rooms.data?.length ?? 0;
  const roomCount = (status: Room["status"]) =>
    (rooms.data ?? []).filter((room) => room.status === status).length;
  const knownTotal = ROOM_STATUSES.reduce((sum, status) => sum + roomCount(status), 0);
  const otherCount = roomTotal - knownTotal; // should always be 0; shown if it is not

  // STEP 57: the cleaner's list is the main block, so it shows the count and more rows.
  const cleaningRows = canSeeAllTasks ? CLEANING_ROWS : MY_TASKS_ROWS;
  const cleaningTitle = canSeeAllTasks
    ? "Rooms to clean"
    : tasks.data === null
      ? "My cleaning tasks"
      : `My cleaning tasks (${openTasks.length})`;

  // A hint worked out from room statuses. The handbook rule is that check-in needs the room to be
  // AVAILABLE (error ROOM_NOT_READY), but the backend always decides. No rooms permission, no hint.
  // It shows only when there is a problem, so a normal row stays quiet.
  const roomStatusByNumber = new Map(
    (rooms.data ?? []).map((room) => [room.roomNumber, room.status] as const),
  );
  function notReadyTag(item: Reservation): ReactNode {
    if (!canSeeRooms || rooms.data === null) return null;
    const statuses = item.rooms.map((entry) => roomStatusByNumber.get(entry.room.roomNumber));
    if (statuses.some((status) => status === undefined)) return null; // an unknown room: say nothing
    const blocking = statuses.find((status) => status !== "AVAILABLE");
    if (blocking === undefined) return null; // ready: nothing to show
    return (
      <IndicatorPill className={statusClasses(blocking)}>Not ready: {statusLabel(blocking)}</IndicatorPill>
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
  // STEP 57: a cleaner has no card here. The list below already shows their count in its title.
  if (canSeeAllTasks) {
    kpis.push({
      label: "Rooms to clean",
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

  // One sentence about the day, built only from what this role may see and what has loaded.
  const summaryParts: string[] = [];
  if (canSeeReservations && arrivalsCount !== null) {
    summaryParts.push(plural(arrivalsCount, "arrival", "arrivals"));
  }
  if (canSeeReservations && departingCount !== null) {
    summaryParts.push(plural(departingCount, "departure", "departures"));
  }
  if (tasks.data !== null && canSeeAllTasks) {
    summaryParts.push(`${plural(openTasks.length, "room", "rooms")} to clean`);
  } else if (tasks.data !== null && canSeeTasks) {
    summaryParts.push(`${plural(openTasks.length, "cleaning task", "cleaning tasks")} for you`);
  }
  const summary = summaryParts.length > 0 ? `${joinParts(summaryParts)} today.` : "What needs doing today.";

  const checkInAction: RowAction | undefined = canCheckIn
    ? { label: "Check in", variant: "primary", onClick: (id) => void run(id, checkIn) }
    : undefined;
  const checkOutAction: RowAction | undefined = canCheckOut
    ? { label: "Check out", variant: "secondary", onClick: (id) => void run(id, checkOut) }
    : undefined;

  // STEP 57: the overdue strip sits at the top for every role that can see reservations,
  // and only appears when someone is overdue.
  const overdueStrip =
    canSeeReservations && overdue.length > 0 ? (
      <section className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3">
        <h2 className="text-sm font-semibold text-danger">Overdue check-outs ({overdue.length})</h2>
        <ReservationRows
          state={inHouse}
          items={overdue}
          emptyText="No overdue check-outs."
          detail={(item) => `Was due ${formatDate(latestCheckOut(item.rooms))}`}
          urgent
          action={checkOutAction}
          busyId={busyId}
        />
      </section>
    ) : null;

  // STEP 57: beside the Front desk the two panels stack. Without it they sit side by side.
  const sidePanelsClass = showFrontDesk
    ? "space-y-4"
    : `grid gap-4 lg:col-span-2 ${canSeeRooms && canSeeTasks ? "lg:grid-cols-2" : ""}`;

  return (
    <div>
      <PageHeader title={greeting()} description={summary} />
      <SampleDataNotice />

      {actionError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {actionError}
        </p>
      )}

      {overdueStrip}

      {kpis.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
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
        {showFrontDesk && (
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
            <div className="space-y-4">
              <div role="group" aria-label="Front desk list" className="flex flex-wrap gap-2">
                <TabButton
                  label="Arriving"
                  count={arrivalsCount}
                  active={tab === "arriving"}
                  onClick={() => setTab("arriving")}
                />
                <TabButton
                  label="Departing"
                  count={departingCount}
                  active={tab === "departing"}
                  onClick={() => setTab("departing")}
                />
              </div>

              {tab === "arriving" ? (
                <ReservationRows
                  state={arrivals}
                  items={arrivals.data ?? []}
                  emptyText="No one is arriving today."
                  detail={(item) => `Out ${formatDate(latestCheckOut(item.rooms))}`}
                  action={checkInAction}
                  problem={notReadyTag}
                  busyId={busyId}
                />
              ) : (
                <ReservationRows
                  state={inHouse}
                  items={departing}
                  emptyText="No one is departing today."
                  action={checkOutAction}
                  busyId={busyId}
                />
              )}
            </div>
          </Panel>
        )}

        {(canSeeRooms || canSeeTasks) && (
          <div className={sidePanelsClass}>
            {canSeeRooms && (
              <Panel
                title="Room board"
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
                    <RoomBoard rooms={rooms.data} />
                    <ul className="-mx-2 flex flex-wrap gap-y-1">
                      {ROOM_STATUSES.map((status) => (
                        <li key={status}>
                          <Link
                            to={`/rooms?status=${status}`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm outline-none hover:bg-sidebar focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            <span aria-hidden="true" className={`size-2.5 rounded-sm ${ROOM_BAR_COLORS[status]}`} />
                            <span className="text-ink-soft">{statusLabel(status)}</span>
                            <span className="font-semibold tabular-nums text-ink">{roomCount(status)}</span>
                          </Link>
                        </li>
                      ))}
                      {otherCount > 0 && (
                        <li className="inline-flex items-center gap-1.5 px-2 py-1 text-sm">
                          <span aria-hidden="true" className="size-2.5 rounded-sm bg-slate-400" />
                          <span className="text-ink-soft">Other</span>
                          <span className="font-semibold tabular-nums text-ink">{otherCount}</span>
                        </li>
                      )}
                    </ul>
                    <p className="mt-2 text-xs text-ink-soft">{roomTotal} rooms in total</p>
                  </>
                )}
              </Panel>
            )}

            {canSeeTasks && (
              <Panel
                title={cleaningTitle}
                action={
                  <ButtonLink to="/housekeeping" variant="secondary" size="sm">
                    {canSeeAllTasks ? "Open housekeeping" : "Open all my tasks"}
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
                    {openTasks.slice(0, cleaningRows).map((task) => (
                      <li key={task.id} className="flex items-center gap-3 py-2">
                        <RoomChip>{task.room.roomNumber}</RoomChip>
                        <span className="flex-1 text-sm text-ink-soft">
                          {TASK_TYPE_LABELS[task.type]}
                        </span>
                        <TaskStatusBadge status={task.status} />
                      </li>
                    ))}
                    {openTasks.length > cleaningRows && (
                      <li className="pt-2 text-xs text-ink-soft">
                        and {openTasks.length - cleaningRows} more
                      </li>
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