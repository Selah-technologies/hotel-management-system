import { useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router";
import { ApiError } from "../api/client";
import { listRoomTypes } from "../api/roomTypes";
import { createRoom, updateRoom } from "../api/roomsManage";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import Button from "../components/Button";
import FormField, { fieldProps, INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import StatusBadge, { statusLabel } from "../components/StatusBadge";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { useRooms } from "../hooks/useRooms";
import { ROOM_STATUSES } from "../types/rooms";
import type { Room, RoomStatus } from "../types/rooms";
import type { RoomType } from "../types/roomTypes";

type Filter = RoomStatus | "ALL";

// Which form is open: none, a new room, or one room's edit form.
type Editor = { kind: "new" } | { kind: "edit"; id: string } | null;

type FormValues = { roomNumber: string; floor: string; roomTypeId: string; notes: string };
type FieldName = "roomNumber" | "floor" | "roomTypeId";
type FormErrors = Partial<Record<FieldName, string>>;
const FIELD_ORDER: FieldName[] = ["roomNumber", "floor", "roomTypeId"];

function validate(values: FormValues, isNew: boolean): FormErrors {
  const errors: FormErrors = {};
  if (isNew && values.roomNumber.trim() === "") errors.roomNumber = "Enter the room number.";
  if (values.floor.trim() !== "" && !/^-?\d+$/.test(values.floor.trim())) {
    errors.floor = "Enter a whole number for the floor, or leave it empty.";
  }
  if (values.roomTypeId === "") errors.roomTypeId = "Choose a room type.";
  return errors;
}

type FieldsProps = {
  initial: Room | null; // empty means a new room
  types: RoomType[];
  onDone: (message: string) => void;
  onCancel: () => void;
};

// The form itself. It only exists once the room types are loaded, so the first values are right.
function RoomFields({ initial, types, onDone, onCancel }: FieldsProps) {
  const isNew = initial === null;
  // The room stores its type's name, so we find the type's id from the name.
  const currentTypeId = types.find((item) => item.name === initial?.roomType.name)?.id ?? "";
  const [values, setValues] = useState<FormValues>({
    roomNumber: initial?.roomNumber ?? "",
    floor: initial?.floor === null || initial?.floor === undefined ? "" : String(initial.floor),
    roomTypeId: currentTypeId,
    notes: initial?.notes ?? "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Only active types can be chosen (the type this room already has is always listed).
  const choices = types.filter((item) => item.isActive || item.id === currentTypeId);
  const errors: FormErrors = submitted ? validate(values, isNew) : {};

  function setField(name: keyof FormValues, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setFormError(null);

    const found = validate(values, isNew);
    const firstMistake = FIELD_ORDER.find((name) => found[name]);
    if (firstMistake) {
      document.getElementById(`room-${firstMistake}`)?.focus();
      return;
    }

    const shared = {
      floor: values.floor.trim() === "" ? null : Number(values.floor),
      roomTypeId: values.roomTypeId,
      notes: values.notes.trim() || null,
    };

    setSubmitting(true);
    try {
      if (initial) {
        const updated = await updateRoom(initial.id, shared);
        onDone(`Saved room ${updated.roomNumber}.`);
      } else {
        const created = await createRoom({ ...shared, roomNumber: values.roomNumber.trim() });
        onDone(`Added room ${created.roomNumber}. It starts as Available.`);
      }
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-6 max-w-2xl rounded-xl border border-line bg-white p-5">
      <h2 className="mb-4 text-base font-semibold text-ink">
        {isNew ? "New room" : `Edit room ${initial.roomNumber}`}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        {isNew && (
          <FormField id="room-roomNumber" label="Room number" error={errors.roomNumber}>
            <input
              {...fieldProps("room-roomNumber", errors.roomNumber)}
              type="text"
              autoComplete="off"
              autoFocus
              value={values.roomNumber}
              onChange={(event) => setField("roomNumber", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        )}
        <FormField id="room-floor" label="Floor (optional)" error={errors.floor}>
          <input
            {...fieldProps("room-floor", errors.floor)}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={values.floor}
            onChange={(event) => setField("floor", event.target.value)}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="room-roomTypeId" label="Room type" error={errors.roomTypeId}>
          <select
            {...fieldProps("room-roomTypeId", errors.roomTypeId)}
            value={values.roomTypeId}
            onChange={(event) => setField("roomTypeId", event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">Choose a room type</option>
            {choices.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </FormField>
        <div className="md:col-span-2">
          <FormField id="room-notes" label="Notes (optional)">
            <textarea
              {...fieldProps("room-notes")}
              rows={2}
              value={values.notes}
              onChange={(event) => setField("notes", event.target.value)}
              className={INPUT_CLASS}
            />
          </FormField>
        </div>
      </div>

      {formError ? (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save room"}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// Loads the room types first, then shows the form.
function RoomForm(props: Omit<FieldsProps, "types">) {
  const types = useLoad(listRoomTypes);
  if (types.loading) {
    return (
      <p role="status" className="mb-4 text-sm text-ink-soft">
        Loading room types…
      </p>
    );
  }
  if (types.error || !types.data) {
    return (
      <div role="alert" className="mb-4 rounded-xl border border-line bg-white p-6">
        <p className="text-sm text-danger">{types.error ?? "Room types could not be loaded."}</p>
        <Button className="mt-3" onClick={types.reload}>
          Try again
        </Button>
      </div>
    );
  }
  return <RoomFields {...props} types={types.data} />;
}

export default function RoomsPage() {
  const { user } = useAuth();
  const { rooms, loading, error, reload } = useRooms();
  const [editor, setEditor] = useState<Editor>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Convenience only: the backend decides who may add or change rooms.
  const canManage = hasAnyPermission(user, ["rooms.manage"]);

  // The chosen status lives in the address, e.g. /rooms?status=DIRTY. That way a link
  // from another screen can open this one already filtered, and F5 keeps the filter.
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get("status");
  // .find() only returns a real status, so text typed into the address can never break the page.
  const filter: Filter = ROOM_STATUSES.find((status) => status === raw) ?? "ALL";

  function chooseFilter(value: Filter) {
    setSearchParams(value === "ALL" ? {} : { status: value });
  }

  function finish(message: string) {
    setEditor(null);
    setNotice(message);
    reload();
  }

  const sorted = [...rooms].sort((a, b) =>
    a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }),
  );
  const visible = filter === "ALL" ? sorted : sorted.filter((room) => room.status === filter);
  const countOf = (status: RoomStatus) => rooms.filter((room) => room.status === status).length;
  const editedId = editor !== null && editor.kind === "edit" ? editor.id : null;
  const edited = editedId === null ? undefined : rooms.find((room) => room.id === editedId);

  const filterButtons: { value: Filter; label: string; count: number }[] = [
    { value: "ALL", label: "All", count: rooms.length },
    ...ROOM_STATUSES.map((status) => ({
      value: status,
      label: statusLabel(status),
      count: countOf(status),
    })),
  ];

  return (
    <div>
      <PageHeader
        title="Rooms"
        description="Room list and status."
        actions={
          canManage && editor === null ? (
            <Button
              onClick={() => {
                setNotice(null);
                setEditor({ kind: "new" });
              }}
            >
              Add room
            </Button>
          ) : undefined
        }
      />
      <SampleDataNotice />

      {notice && (
        <p role="status" className="mb-4 rounded-lg border border-line bg-sidebar px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      )}

      {canManage && editor?.kind === "new" && (
        <RoomForm key="new" initial={null} onDone={finish} onCancel={() => setEditor(null)} />
      )}
      {canManage && editor?.kind === "edit" && edited && (
        <RoomForm key={edited.id} initial={edited} onDone={finish} onCancel={() => setEditor(null)} />
      )}

      {loading && (
        <p role="status" className="text-sm text-ink-soft">
          Loading rooms…
        </p>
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
          <div className="mb-4 flex flex-wrap gap-2">
            {filterButtons.map((button) => (
              <Button
                key={button.value}
                size="sm"
                variant={filter === button.value ? "primary" : "secondary"}
                aria-pressed={filter === button.value}
                onClick={() => chooseFilter(button.value)}
              >
                {button.label} ({button.count})
              </Button>
            ))}
          </div>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>Room</th>
                  <th scope="col" className={TH}>Floor</th>
                  <th scope="col" className={TH}>Type</th>
                  <th scope="col" className={TH}>Status</th>
                  {canManage && (
                    <th scope="col" className={TH}>Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className={TBODY}>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={canManage ? 5 : 4} className="px-4 py-6 text-center text-ink-soft">
                      No rooms with this status.
                    </td>
                  </tr>
                ) : (
                  visible.map((room) => (
                    <tr key={room.id} className="hover:bg-sidebar">
                      <td className={TD}>
                        <p className="font-semibold text-ink">{room.roomNumber}</p>
                        {room.notes ? <p className="text-xs text-ink-soft">{room.notes}</p> : null}
                      </td>
                      <td className={`${TD} text-ink-soft`}>{room.floor ?? "—"}</td>
                      <td className={`${TD} text-ink-soft`}>{room.roomType.name}</td>
                      <td className={TD}>
                        <StatusBadge status={room.status} />
                      </td>
                      {canManage && (
                        <td className={TD}>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setNotice(null);
                              setEditor({ kind: "edit", id: room.id });
                            }}
                          >
                            Edit
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}