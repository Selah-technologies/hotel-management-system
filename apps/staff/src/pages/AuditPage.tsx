import { Fragment, useState } from "react";
import { listAuditLogs } from "../api/audit";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import { INPUT_CLASS } from "../components/FormField";
import PageHeader from "../components/PageHeader";
import SampleDataNotice from "../components/SampleDataNotice";
import { TABLE, TABLE_WRAP, TBODY, TD, TH, THEAD } from "../components/tableStyles";
import { useLoad } from "../hooks/useLoad";
import { formatDateTime } from "../lib/formatDateTime";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";

// The saved "before" or "after" values as readable text. Empty means there was nothing.
function describeJson(value: Record<string, unknown> | null): string {
  return value === null ? "Nothing" : JSON.stringify(value, null, 2);
}

export default function AuditPage() {
  const { data, loading, error, reload } = useLoad(listAuditLogs);
  const [query, setQuery] = useState("");
  const [entityType, setEntityType] = useState("");
  const [openId, setOpenId] = useState<string | null>(null); // which row shows its details

  // Worked out on every render. Newest first ("2026-12-04T..." text sorts in date order).
  const entries = [...(data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const entityTypes = Array.from(new Set(entries.map((item) => item.entityType))).sort();
  const needle = query.trim().toLowerCase();
  const visible = entries.filter(
    (item) =>
      (entityType === "" || item.entityType === entityType) &&
      (needle === "" ||
        (item.actor?.fullName ?? "system").toLowerCase().includes(needle) ||
        item.action.toLowerCase().includes(needle) ||
        (item.entityId ?? "").toLowerCase().includes(needle)),
  );
  const filtered = needle !== "" || entityType !== "";

  function clearFilters() {
    setQuery("");
    setEntityType("");
  }

  return (
    <div>
      <PageHeader title="Audit log" description="Who changed what, and when. This list is read-only." />
      <SampleDataNotice />

      {loading && (
        <LoadingState label="Loading audit log…" />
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
          <div className="mb-4 flex flex-wrap gap-4">
            <div className="md:w-80">
              <label htmlFor="audit-search" className="block text-sm font-semibold text-ink">
                Search
              </label>
              <div className="mt-1">
                <input
                  id="audit-search"
                  type="search"
                  placeholder="Person, action or record"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="md:w-56">
              <label htmlFor="audit-entity" className="block text-sm font-semibold text-ink">
                Record type
              </label>
              <div className="mt-1">
                <select
                  id="audit-entity"
                  value={entityType}
                  onChange={(event) => setEntityType(event.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="">All types</option>
                  {entityTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p role="status" className="mb-2 text-sm text-ink-soft">
            Showing {visible.length} of {entries.length} entries
          </p>

          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className={TH}>When</th>
                  <th scope="col" className={TH}>Who</th>
                  <th scope="col" className={TH}>Action</th>
                  <th scope="col" className={TH}>Record</th>
                  <th scope="col" className={TH}>Details</th>
                </tr>
              </thead>
              <tbody className={TBODY}>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">
                      <EmptyState
  title={filtered ? "No entries match your filters." : "No entries yet."}
  hint={filtered ? "Try fewer filters." : "Payments, refunds and other actions appear here."}
/>
                      {filtered && (
                        <Button variant="secondary" size="sm" className="mt-3" onClick={clearFilters}>
                          Clear filters
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  visible.map((item) => {
                    const open = openId === item.id;
                    return (
                      <Fragment key={item.id}>
                        <tr className="hover:bg-sidebar">
                          <td className={`${TD} whitespace-nowrap text-ink-soft`}>{formatDateTime(item.createdAt)}</td>
                          <td className={`${TD} font-semibold text-ink`}>
                            <span className="flex items-center gap-2.5">
                              <Avatar name={item.actor?.fullName ?? "System"} />
                              {item.actor?.fullName ?? "System"}
                            </span>
                          </td>
                          <td className={`${TD} whitespace-nowrap`}>
                            <code className="rounded bg-sidebar px-1.5 py-0.5 text-xs text-ink">{item.action}</code>
                          </td>
                          <td className={TD}>
                            <span className="block text-ink">{item.entityType}</span>
                            {item.entityId ? <span className="block text-xs text-ink-soft">{item.entityId}</span> : null}
                          </td>
                          <td className={TD}>
                            <Button
                              size="sm"
                              variant="secondary"
                              aria-expanded={open}
                              onClick={() => setOpenId(open ? null : item.id)}
                            >
                              {open ? "Hide details" : "Show details"}
                            </Button>
                          </td>
                        </tr>
                        {open && (
                          <tr className="bg-sidebar/50">
                            <td colSpan={5} className="px-4 py-3">
                              <div className="grid gap-3 md:grid-cols-2">
                                <div>
                                  <p className="mb-1 text-sm font-semibold text-ink">Before</p>
                                  <pre className="overflow-x-auto rounded-lg border border-line bg-white p-3 text-xs text-ink">
                                    {describeJson(item.before)}
                                  </pre>
                                </div>
                                <div>
                                  <p className="mb-1 text-sm font-semibold text-ink">After</p>
                                  <pre className="overflow-x-auto rounded-lg border border-line bg-white p-3 text-xs text-ink">
                                    {describeJson(item.after)}
                                  </pre>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}