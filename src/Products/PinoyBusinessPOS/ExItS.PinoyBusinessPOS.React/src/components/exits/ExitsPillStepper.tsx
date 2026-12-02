import type { CSSProperties } from "react";
import { Minus, Plus } from "lucide-react";
import {
  PILL_STEPPER_DEFAULT_METRICS,
  PILL_STEPPER_DEFAULT_SIZE,
  PILL_STEPPER_SHAPE,
  type PillStepperMetrics,
  type PillStepperSize,
} from "@/features/ui-standards/pill-stepper-global-default";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-pill-stepper.css";

export type ExitsPillStepperProps = {
  value: number | string;
  decreaseLabel: string;
  increaseLabel: string;
  onDecrement: () => void;
  onIncrement: () => void;
  onValueClick?: () => void;
  valueClickLabel?: string;
  unitSuffix?: string;
  size?: PillStepperSize;
  metrics?: Partial<PillStepperMetrics>;
  disabled?: boolean;
  incrementDisabled?: boolean;
  decrementDisabled?: boolean;
  className?: string;
  /** Prefix for -value / -increment / -decrement (and root unless omitRootTestId). */
  testId?: string;
  /** When nested under another testId owner (e.g. QuantityWeightInput), skip root data-testid. */
  omitRootTestId?: boolean;
};

function resolveMetrics(
  size: PillStepperSize,
  partial?: Partial<PillStepperMetrics>,
): PillStepperMetrics {
  return { ...PILL_STEPPER_DEFAULT_METRICS[size], ...partial };
}

/**
 * Shared Pill Stepper — Soft Neutral track · circular Soft Danger − · Solid Primary +.
 * Full in Product Selection · Compact in Cart. Shape locked Pill.
 */
export function ExitsPillStepper({
  value,
  decreaseLabel,
  increaseLabel,
  onDecrement,
  onIncrement,
  onValueClick,
  valueClickLabel,
  unitSuffix,
  size = PILL_STEPPER_DEFAULT_SIZE,
  metrics: metricsPartial,
  disabled = false,
  incrementDisabled = false,
  decrementDisabled = false,
  className,
  testId = "exits-pill-stepper",
  omitRootTestId = false,
}: ExitsPillStepperProps) {
  const metrics = resolveMetrics(size, metricsPartial);
  const display = String(value);
  const cssVars = {
    ["--exits-pill-stepper-pad" as string]: `${metrics.trackPaddingPx}px`,
    ["--exits-pill-stepper-btn" as string]: `${metrics.buttonPx}px`,
    ["--exits-pill-stepper-icon" as string]: `${metrics.iconPx}px`,
    ["--exits-pill-stepper-fz" as string]: `${metrics.valueFontPx}px`,
    ["--exits-pill-stepper-fw" as string]: String(metrics.valueWeight),
  } as CSSProperties;

  const valueNode = (
    <>
      <span data-testid={`${testId}-value`}>{display}</span>
      {unitSuffix ? (
        <span className="exits-pill-stepper__unit" aria-hidden>
          {unitSuffix}
        </span>
      ) : null}
    </>
  );

  return (
    <div
      className={cn("exits-pill-stepper", className)}
      style={cssVars}
      data-slot="exits-pill-stepper"
      data-size={size}
      data-shape={PILL_STEPPER_SHAPE}
      data-testid={omitRootTestId ? undefined : testId}
    >
      <button
        type="button"
        className="exits-pill-stepper__btn exits-pill-stepper__btn--minus"
        aria-label={decreaseLabel}
        disabled={disabled || decrementDisabled}
        data-testid={`${testId}-decrement`}
        onClick={onDecrement}
      >
        <Minus
          aria-hidden
          width={metrics.iconPx}
          height={metrics.iconPx}
          strokeWidth={metrics.iconStroke}
        />
      </button>

      {onValueClick ? (
        <button
          type="button"
          className="exits-pill-stepper__value exits-pill-stepper__value-btn"
          aria-label={valueClickLabel ?? display}
          disabled={disabled}
          data-testid={`${testId}-value-btn`}
          onClick={onValueClick}
        >
          {valueNode}
        </button>
      ) : (
        <div className="exits-pill-stepper__value">{valueNode}</div>
      )}

      <button
        type="button"
        className="exits-pill-stepper__btn exits-pill-stepper__btn--plus"
        aria-label={increaseLabel}
        disabled={disabled || incrementDisabled}
        data-testid={`${testId}-increment`}
        onClick={onIncrement}
      >
        <Plus
          aria-hidden
          width={metrics.iconPx}
          height={metrics.iconPx}
          strokeWidth={metrics.iconStroke}
        />
      </button>
    </div>
  );
}
