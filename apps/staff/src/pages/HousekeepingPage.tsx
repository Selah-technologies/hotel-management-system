import { useState } from "react";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import { CARD } from "../components/cardStyles";
import FilterTabs from "../components/FilterTabs";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import TaskStatusBadge from "../components/TaskStatusBadge";
import { useHousekeepingTasks } from "../hooks/useHousekeepingTasks";
import { TASK_TYPE_LABELS } from "../types/housekeeping";
import type { TaskStatus } from "../types/housekeeping";
import LoadingState from "../components/LoadingState";

type Filter = "OPEN" | "DONE" | "ALL";

// The coloured edge of each task card (same colours as the status badge).
const TASK_BAR: Record<TaskStatus, string> = {
  PENDING: "bg-orange-400",
  IN_PROGRESS: "bg-yellow-400",
  DONE: "bg-green-500",
  CANCELLED: "bg-slate-300",
};

export default function HousekeepingPage() {
  const { user } = useAuth();
  const { tasks, loading, error, reload, start, complete, busyId, actionError } =
    useHousekeepingTasks();
  const [filter, setFilter] = useState<Filter>("OPEN");

  // Convenience only: the backend decides who may update a task.
  const canUpdate = hasAnyPermission(user, ["housekeeping.update"]);

  const isOpen = (status: string) => status === "PENDING" || status === "IN_PROGRESS";
  const visible = tasks.filter((task) => {
    if (filter === "OPEN") return isOpen(task.status);
    if (filter === "DONE") return task.status === "DONE";
    return true;
  });

  const filterButtons: { value: Filter; label: string; count: number }[] = [
    { value: "OPEN", label: "Open", count: tasks.filter((t) => isOpen(t.status)).length },
    { value: "DONE", label: "Done", count: tasks.filter((t) => t.status === "DONE").length },
    { value: "ALL", label: "All", count: tasks.length },
  ];

  return (
    <div>
      <PageHeader title="Housekeeping" description="Cleaning tasks and their progress." />
      <SampleDataNotice />

      {loading && (
        <LoadingState label="Loading tasks…" />
      )}

      {!loading && error && (
        <div role="alert" className="rounded-xl border border-line bg-white p-6">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="mb-4">
            <FilterTabs label="Filter tasks" options={filterButtons} value={filter} onChange={setFilter} />
          </div>

          {actionError && (
            <p role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
              {actionError}
            </p>
          )}

          {visible.length === 0 ? (
            <p className="text-sm text-ink-soft">No tasks here.</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {visible.map((task) => (
                <li key={task.id} className={`${CARD} relative overflow-hidden p-5 pl-6`}>
                  <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1.5 ${TASK_BAR[task.status]}`} />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-3xl font-semibold text-ink">Room {task.room.roomNumber}</p>
                      <p className="text-sm text-ink-soft">{TASK_TYPE_LABELS[task.type]}</p>
                    </div>
                    <TaskStatusBadge status={task.status} />
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
                    {task.assignedTo ? <Avatar name={task.assignedTo.fullName} className="size-6 text-[10px]" /> : null}
                    Assigned to: {task.assignedTo?.fullName ?? "Not assigned"}
                  </p>
                  {task.notes ? <p className="mt-1 text-sm text-ink-soft">{task.notes}</p> : null}

                  {canUpdate && task.status === "PENDING" && (
                    <Button
                      className="mt-4 w-full"
                      disabled={busyId === task.id}
                      onClick={() => start(task.id)}
                    >
                      {busyId === task.id ? "Saving…" : "Start cleaning"}
                    </Button>
                  )}
                  {canUpdate && task.status === "IN_PROGRESS" && (
                    <Button
                      className="mt-4 w-full"
                      disabled={busyId === task.id}
                      onClick={() => complete(task.id)}
                    >
                      {busyId === task.id ? "Saving…" : "Mark as done"}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}