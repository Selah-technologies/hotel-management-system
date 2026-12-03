import type { ButtonHTMLAttributes } from "react";
import { Link } from "react-router";
import type { LinkProps } from "react-router";

type Variant = "primary" | "secondary";
type Size = "md" | "sm";

// One place for what every button looks like. Primary = the main action on a screen.
// Secondary = everything else.
function classesFor(variant: Variant, size: Size, extra?: string): string {
  const look =
    variant === "primary"
      ? "bg-ink text-white hover:bg-ink/90"
      : "border border-line bg-white text-ink hover:bg-sidebar";
  const height = size === "md" ? "min-h-10 px-4" : "min-h-8 px-3";
  return `inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${look} ${height} ${extra ?? ""}`;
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