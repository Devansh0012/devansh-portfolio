import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded font-medium disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-accent",
  secondary: "bg-wash text-ink hover:bg-ink/10",
  ghost: "text-ink hover:bg-wash",
  outline: "border border-muted text-ink hover:bg-wash",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

/**
 * Shared visual recipe for anything that should *look* like a button.
 *
 * Exported so links can be styled as buttons directly:
 *
 *   <Link href="/x" className={buttonVariants({ variant: "primary" })}>…</Link>
 *
 * Pages previously wrapped `<Button>` inside `<Link>`, which renders a
 * `<button>` nested in an `<a>`. That's invalid HTML: browsers and assistive
 * tech disagree about which element receives the activation, so the control can
 * be announced twice or swallow the Enter key.
 */
export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export { Button };
