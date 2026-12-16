import { Link } from "react-router";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import NavIcon from "../components/NavIcon";
import PageHeader from "../components/PageHeader";
import { REPORTS } from "../reports";

export default function ReportsPage() {
  const { user } = useAuth();
  // Convenience only: the backend decides who may read each report.
  const reports = REPORTS.filter((report) => hasAnyPermission(user, [report.permission]));

  return (
    <div>
      <PageHeader title="Reports" description="Read-only numbers for management." />
      {reports.length === 0 ? (
        <p className="text-sm text-ink-soft">No reports are available for your role.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <li key={report.slug}>
              <Link
                to={`/reports/${report.slug}`}
                className="group flex h-full items-start gap-4 rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(11,61,62,0.06)] outline-none transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                  <NavIcon to="/reports" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl font-semibold text-ink">{report.title}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{report.description}</span>
                  <span className="mt-3 inline-block text-sm font-semibold text-brand group-hover:underline">
                    Open report
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}