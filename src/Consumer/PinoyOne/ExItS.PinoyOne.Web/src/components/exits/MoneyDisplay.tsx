import { formatPeso } from "@/lib/format-money";
import { cn } from "@/lib/utils";

export type MoneyDisplayVariant = "table" | "kpi" | "inline" | "list";

type Props = {
  amount: number;
  /** Presentation only — does not change rounding or currency rules. */
  variant?: MoneyDisplayVariant;
  className?: string;
  testId?: string;
  /** Override formatted string (still uses same locale rules via formatPeso by default). */
  format?: (amount: number) => string;
  "aria-label"?: string;
};

/**
 * Shared numeric presentation for ExItS 2030 surfaces.
 * Reuses formatPeso / existing currency rules — no calculation changes.
 */
export function MoneyDisplay({
  amount,
  variant = "inline",
  className,
  testId,
  format = formatPeso,
  "aria-label": ariaLabel,
}: Props) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const text = format(safe);
  const negative = safe < 0;

  return (
    <span
      className={cn(
        "exs-money",
        variant === "table" && "exs-money--table",
        variant === "list" && "exs-money--list",
        variant === "kpi" && "exs-money--kpi",
        variant === "inline" && "exs-money--table",
        negative && "text-destructive",
        className,
      )}
      data-slot="money-display"
      data-variant={variant}
      data-negative={negative ? "true" : undefined}
      data-testid={testId}
      aria-label={ariaLabel ?? text}
    >
      {text}
    </span>
  );
}
