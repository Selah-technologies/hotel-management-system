import { Link, useParams } from "react-router";
import { hasAnyPermission } from "../auth/permissions";
import { useAuth } from "../auth/useAuth";
import PageHeader from "../components/PageHeader";
import Panel from "../components/Panel";
import SampleDataNotice from "../components/SampleDataNotice";
import { REPORTS } from "../reports";
import NotAllowedPage from "./NotAllowedPage";
import NotFoundPage from "./NotFoundPage";
import CancellationsReport from "./reports/CancellationsReport";
import OccupancyReport from "./reports/OccupancyReport";

// Which body belongs to which report. Reports without numbers yet show a clear message.
function ReportBody({ slug }: { slug: string }) {
  if (slug === "occupancy") return <OccupancyReport />;
  if (slug === "cancellations") return <CancellationsReport />;
  return (
    <Panel title="Report data">
      <div className="flex min-h-48 flex-col items-center justify-center text-center">
        <p className="font-semibold text-ink">Not available yet</p>
        <p className="mt-1 max-w-sm text-sm text-ink-soft">
          This report needs invoices and payments. They are not part of the sample data, and the hotel's money
          rules are still to be confirmed.
        </p>
      </div>
    </Panel>
  );
}

export default function ReportPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const report = REPORTS.find((item) => item.slug === slug);

  if (!report) return <NotFoundPage />;
  // Each report has its own permission, so the Reports menu check alone is not enough.
  if (!hasAnyPermission(user, [report.permission])) return <NotAllowedPage />;

  return (
    <div>
      <Link
        to="/reports"
        className="mb-4 inline-block text-sm text-ink underline outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        Back to Reports
      </Link>
      <PageHeader title={report.title} description={report.description} />
      <SampleDataNotice />
      <ReportBody slug={report.slug} />
    </div>
  );
}