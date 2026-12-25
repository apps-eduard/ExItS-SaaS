import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style"> & {
  variant?: "primary" | "outline";
  /** Shown before the words. While `busy`, the ring takes its place. */
  icon?: ReactNode;
  /** The button is working: it cannot be pressed again, keeps its color and its size, and shows the ring. */
  busy?: boolean;
  full?: boolean;
};

export function Button({
  variant = "primary",
  icon,
  busy = false,
  full = false,
  disabled,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className="ds-button"
      data-variant={variant}
      data-full={full || undefined}
      data-icon={icon ? "" : undefined}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
    >
      <span className="ds-button-slot" aria-hidden>
        {icon ? <span className="ds-button-icon">{icon}</span> : null}
        <svg className="ds-button-ring" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" pathLength="100" />
        </svg>
      </span>
      <span className="ds-button-label">{children}</span>
    </button>
  );
}
