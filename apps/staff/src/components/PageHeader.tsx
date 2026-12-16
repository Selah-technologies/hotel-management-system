import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode; // the main button(s) of the screen, shown on the right
};

export default function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">{title}</h1>
        {/* The brass rule: the small signature of the app. */}
        <div aria-hidden="true" className="mt-2 h-0.5 w-10 rounded-full bg-brass" />
        {description ? (
          <p className="mt-3 max-w-prose text-sm text-ink-soft">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
