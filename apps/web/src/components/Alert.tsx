import type { ReactNode } from "react";
import { Icon } from "./Icon";

type Tone = "error" | "success" | "warning" | "info";

const TONES: Record<Tone, string> = {
  error: "bg-danger-soft text-danger border-danger/30",
  success: "bg-success-soft text-success border-success/30",
  warning: "bg-warn-soft text-warn border-warn/30",
  info: "bg-accent-soft text-accent-dark border-accent/30",
};

export function Alert({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${TONES[tone]}`}
    >
      <Icon name={tone === "success" ? "check" : tone === "info" ? "info" : "alert"} size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
