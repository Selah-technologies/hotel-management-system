import type { MaintenanceStatus, Severity } from "../types/maintenance";

// Colours follow the rest of the app: red = urgent, orange = not started,
// yellow = in progress, green = done, grey = closed or low.
// The handbook defines badge colours for room statuses only. These are my choice,
// TO BE CONFIRMED WITH THE TEAM (Member 4, UX). The text is always shown too.
const SEVERITY_STYLES: Record<Severity, { label: string; classes: string }> = {
  LOW: { label: "Low", classes: "bg-slate-100 text-slate-900" },
  MEDIUM: { label: "Medium", classes: "bg-yellow-100 text-yellow-900" },
  HIGH: { label: "High", classes: "bg-red-100 text-red-900" },
  CRITICAL: { label: "Critical", classes: "bg-red-700 text-white" },
};

const STATUS_STYLES: Record<MaintenanceStatus, { label: string; classes: string }> = {
  OPEN: { label: "Open", classes: "bg-orange-100 text-orange-900" },
  IN_PROGRESS: { label: "In progress", classes: "bg-yellow-100 text-yellow-900" },
  RESOLVED: { label: "Resolved", classes: "bg-green-100 text-green-900" },
  CANCELLED: { label: "Cancelled", classes: "bg-slate-100 text-slate-900" },
};

export function severityLabel(severity: Severity): string {
  return SEVERITY_STYLES[severity].label;
}

export function maintenanceStatusLabel(status: MaintenanceStatus): string {
  return STATUS_STYLES[status].label;
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const style = SEVERITY_STYLES[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}

export function MaintenanceStatusBadge({ status }: { status: MaintenanceStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.classes}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}