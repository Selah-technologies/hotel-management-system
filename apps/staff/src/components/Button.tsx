import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router";
import type { LinkProps } from "react-router";

type Variant = "primary" | "secondary" | "danger";
type Size = "md" | "sm";

// One place for what every button looks like.
// primary = the main action on a screen, secondary = everything else,
// danger = a quiet red button for cancelling or removing something.
function classesFor(variant: Variant, size: Size, extra?: string): string {
  const look =
    variant === "primary"
      ? "bg-brand text-white shadow-sm hover:bg-deep"
      : variant === "secondary"
        ? "border border-line bg-white text-ink hover:border-brand/40 hover:bg-sidebar"
        : "text-danger hover:bg-red-50";
  const height = size === "md" ? "min-h-10 px-4" : "min-h-8 px-3";
  return `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold outline-none transition active:translate-y-px focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${look} ${height} ${extra ?? ""}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export default function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  return <button type={type} className={classesFor(variant, size, className)} {...rest} />;
}

type ButtonLinkProps = Omit<LinkProps, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
};

// A link that looks like a button (it goes to another screen).
export function ButtonLink({ variant = "primary", size = "md", className, ...rest }: ButtonLinkProps) {
  return <Link className={classesFor(variant, size, className)} {...rest} />;
}