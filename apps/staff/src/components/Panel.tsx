import type { ReactNode } from "react";
import { CARD } from "./cardStyles";

type PanelProps = {
  title: string;
  action?: ReactNode; // for example a link-button to the full screen
  children: ReactNode;
};

export default function Panel({ title, action, children }: PanelProps) {
  return (
    <section className={`${CARD} p-4 md:p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
