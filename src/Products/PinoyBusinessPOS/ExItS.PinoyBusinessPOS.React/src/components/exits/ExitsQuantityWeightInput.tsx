import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Diff, Keyboard } from "lucide-react";
import { ExitsPillStepper } from "@/components/exits/ExitsPillStepper";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { useResolvedFieldFocusMotion } from "@/lib/design/exits-field-focus-context";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import {
  inputFocusMotionUsesSignatureAccent,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import type { FieldFocusMotionProp } from "@/features/ui-standards/field-focus-global-default";
import {
  QUANTITY_WEIGHT_DEFAULT_METRICS,
  QUANTITY_WEIGHT_DEFAULT_MODE,
  QUANTITY_WEIGHT_ENTER_SUFFIX_FONT_SIZE_PX,
  QUANTITY_WEIGHT_MODE_SEGMENT_APPEARANCE,
  QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE,
  type QuantityWeightInputMetrics,
  type QuantityWeightInputMode,
} from "@/features/ui-standards/quantity-weight-input-global-default";
import {
  clampQuantityToPrecision,
  formatQuantityValue,
  parseQuantityTyping,
} from "@/lib/quantity-rules";
import { cn } from "@/lib/utils";
import "@/components/shadcn/input-focus-motion.css";
import "@/components/exits/exits-quantity-weight-input.css";

/**
 * Accept empty / incomplete / valid typed raw; reject letters, signs, sci-notation,
 * extra separators, excess precision. Used for typing + paste.
 */
export function acceptQuantityWeightEnterRaw(
  raw: string,
  precision: number,
): string | null {
  const parsed = parseQuantityTyping(raw, precision);
  if (parsed.kind === "invalid") {
    return null;
  }
  return raw;
}

export type ExitsQuantityWeightInputProps = {
  /** Committed numeric value (null when empty / incomplete). */
  value: number | null;
  onValueChange: (next: number | null, raw: string) => void;
  unitSuffix: string;
  /** Whole qty → 0 · weight → 2 (or product precision). */
  precision?: number;
  step?: number;
  min?: number;
  max?: number | null;
  mode?: QuantityWeightInputMode;
  onModeChange?: (mode: QuantityWeightInputMode) => void;
  /** Autofocus Enter field when sheet opens / mode returns to enter. */
  autoFocusEnter?: boolean;
  disabled?: boolean;
  shape?: ExitsShapeProp;
  focusMotion?: FieldFocusMotionProp | InputFocusMotion;
  metrics?: Partial<QuantityWeightInputMetrics>;
  enterLabel?: string;
  stepperLabel?: string;
  decreaseLabel?: string;
  increaseLabel?: string;
  inputAriaLabel?: string;
  className?: string;
  testId?: string;
};

function resolveMetrics(
  partial?: Partial<QuantityWeightInputMetrics>,
): QuantityWeightInputMetrics {
  return { ...QUANTITY_WEIGHT_DEFAULT_METRICS, ...partial };
}

function roundStep(value: number, precision: number): number {
  return clampQuantityToPrecision(value, precision);
}

/**
 * Shared Quantity / Weight input — Enter (keyboard) · Stepper (±).
 * Preserves value across mode switches; Enter autofocus + select-all.
 */
export function ExitsQuantityWeightInput({
  value,
  onValueChange,
  unitSuffix,
  precision = 0,
  step: stepProp,
  min = precision <= 0 ? 1 : 0.1,
  max = null,
  mode: modeProp,
  onModeChange,
  autoFocusEnter = true,
  disabled = false,
  shape = "auto",
  focusMotion: focusMotionProp = "auto",
  metrics: metricsPartial,
  enterLabel = "Enter",
  stepperLabel = "Stepper",
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  inputAriaLabel,
  className,
  testId = "exits-qw-input",
}: ExitsQuantityWeightInputProps) {
  const metrics = resolveMetrics(metricsPartial);
  const step =
    stepProp ??
    (precision <= 0 ? metrics.quantityStep : metrics.weightStep);
  const reduceMotion = useExitsReducedMotion();
  const focusMotion = useResolvedFieldFocusMotion(focusMotionProp);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [uncontrolledMode, setUncontrolledMode] = useState<QuantityWeightInputMode>(
    QUANTITY_WEIGHT_DEFAULT_MODE,
  );
  const mode = modeProp ?? uncontrolledMode;
  const setMode = (next: QuantityWeightInputMode) => {
    onModeChange?.(next);
    if (modeProp === undefined) setUncontrolledMode(next);
  };

  const [raw, setRaw] = useState(() =>
    value != null && Number.isFinite(value)
      ? formatQuantityValue(value, precision)
      : "",
  );

  // Sync raw when committed value changes externally (e.g. open sheet with edit qty).
  useEffect(() => {
    if (value == null) {
      if (raw !== "" && parseQuantityTyping(raw, precision).kind !== "incomplete") {
        setRaw("");
      }
      return;
    }
    const formatted = formatQuantityValue(value, precision);
    const parsed = parseQuantityTyping(raw, precision);
    if (parsed.kind === "value" && Math.abs(parsed.value - value) < 1e-9) {
      return;
    }
    if (parsed.kind === "incomplete") return;
    setRaw(formatted);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-sync on external value
  }, [value, precision]);

  const focusEnterField = (selectAll: boolean) => {
    const el = inputRef.current;
    if (!el || disabled) return;
    el.focus({ preventScroll: true });
    if (selectAll && el.value) {
      el.select();
    }
  };

  useLayoutEffect(() => {
    if (!autoFocusEnter || mode !== "enter" || disabled) return;
    const frame = window.requestAnimationFrame(() => focusEnterField(true));
    return () => window.cancelAnimationFrame(frame);
  }, [autoFocusEnter, mode, disabled]);

  useEffect(() => {
    if (mode === "stepper") {
      inputRef.current?.blur();
    }
  }, [mode]);

  const decorative =
    !reduceMotion &&
    !disabled &&
    focusMotion !== "none";
  const shellMotion =
    decorative && inputFocusMotionUsesSignatureAccent(focusMotion)
      ? focusMotion
      : "signature-accent-edge";
  const mergedStyle = mergeShapeStyle("field", shape);
  const shapeAttr = shapeDataAttr(shape);
  const shellRadius =
    mergedStyle &&
    typeof mergedStyle === "object" &&
    "borderRadius" in mergedStyle
      ? { borderRadius: mergedStyle.borderRadius as string | number }
      : undefined;

  const commitRaw = (nextRaw: string) => {
    const accepted = acceptQuantityWeightEnterRaw(nextRaw, precision);
    if (accepted === null) {
      // Reject invalid keystroke / paste — keep previous raw.
      return;
    }
    setRaw(accepted);
    const parsed = parseQuantityTyping(accepted, precision);
    if (parsed.kind === "empty" || parsed.kind === "incomplete") {
      onValueChange(null, accepted);
      return;
    }
    if (parsed.kind !== "value") {
      onValueChange(null, accepted);
      return;
    }
    // Do not silently round valid typed weights — parse already enforces precision.
    let next = parsed.value;
    if (next < 0) {
      onValueChange(null, accepted);
      return;
    }
    if (max != null && Number.isFinite(max) && next > max) {
      next = roundStep(max, precision);
      const capped = formatQuantityValue(next, precision);
      setRaw(capped);
      onValueChange(next, capped);
      return;
    }
    onValueChange(next, accepted);
  };

  const applyStepper = (direction: 1 | -1) => {
    const base = value != null && Number.isFinite(value) ? value : 0;
    let next = roundStep(base + direction * step, precision);
    if (next < min) next = direction < 0 ? (value != null && value > 0 ? min : 0) : min;
    if (next <= 0 && direction < 0) {
      onValueChange(null, "");
      setRaw("");
      return;
    }
    if (max != null && Number.isFinite(max) && next > max) {
      next = roundStep(max, precision);
    }
    const formatted = formatQuantityValue(next, precision);
    setRaw(formatted);
    onValueChange(next, formatted);
  };

  const displayStepper =
    value != null && Number.isFinite(value) && value > 0
      ? formatQuantityValue(value, precision)
      : "0";

  const canDecrement =
    !disabled && value != null && Number.isFinite(value) && value > 0;
  const canIncrement =
    !disabled &&
    (max == null ||
      !Number.isFinite(max) ||
      (value ?? 0) < max - 1e-12);

  const cssVars = {
    ["--exits-qw-enter-h" as string]: `${metrics.enterHeightPx}px`,
    ["--exits-qw-enter-fz" as string]: `${metrics.enterFontSizePx}px`,
    ["--exits-qw-enter-fw" as string]: String(metrics.enterFontWeight),
    ["--exits-qw-enter-suffix-fz" as string]: `${QUANTITY_WEIGHT_ENTER_SUFFIX_FONT_SIZE_PX}px`,
    ["--exits-qw-stepper-btn" as string]: `${metrics.stepperButtonPx}px`,
    ["--exits-qw-stepper-fz" as string]: `${metrics.stepperValueFontPx}px`,
    ["--exits-qw-stepper-fw" as string]: String(metrics.stepperValueWeight),
  } as CSSProperties;

  return (
    <div
      className={cn("exits-qw-input", className)}
      style={cssVars}
      data-slot="exits-quantity-weight-input"
      data-mode={mode}
      data-testid={testId}
    >
      <div className="exits-qw-input__mode">
        <ExitsSegmentedControl
          label="Input mode"
          hideLabel
          id={`${inputId}-mode`}
          value={mode}
          onChange={setMode}
          appearance={QUANTITY_WEIGHT_MODE_SEGMENT_APPEARANCE}
          shape={QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE}
          options={[
            {
              value: "enter",
              label: enterLabel,
              icon: Keyboard,
              testId: `${testId}-mode-enter`,
            },
            {
              value: "stepper",
              label: stepperLabel,
              icon: Diff,
              testId: `${testId}-mode-stepper`,
            },
          ]}
        />
      </div>

      {mode === "enter" ? (
        <span
          className="exits-input-shell exits-qw-enter"
          data-slot="qw-enter-shell"
          data-focus-motion={shellMotion}
          data-exs-shape={shapeAttr}
          style={shellRadius}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            inputMode={precision > 0 ? "decimal" : "numeric"}
            pattern={precision > 0 ? "[0-9]*[.,]?[0-9]*" : "[0-9]*"}
            autoComplete="off"
            enterKeyHint="done"
            disabled={disabled}
            value={raw}
            aria-label={inputAriaLabel}
            data-exits-field=""
            data-slot="qw-enter-input"
            data-testid={`${testId}-enter`}
            data-exs-shape={shapeAttr}
            data-focus-motion={shellMotion}
            className="exits-input exits-qw-enter__input"
            placeholder="0"
            spellCheck={false}
            onChange={(e) => commitRaw(e.target.value)}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (acceptQuantityWeightEnterRaw(text, precision) === null) {
                e.preventDefault();
              }
            }}
            onBeforeInput={(e) => {
              // Mobile / composition: block characters that cannot form a valid draft.
              const native = e.nativeEvent as InputEvent;
              if (native.inputType?.startsWith("delete")) return;
              const data = native.data;
              if (data == null || data === "") return;
              const el = e.currentTarget;
              const start = el.selectionStart ?? el.value.length;
              const end = el.selectionEnd ?? el.value.length;
              const next = `${el.value.slice(0, start)}${data}${el.value.slice(end)}`;
              if (acceptQuantityWeightEnterRaw(next, precision) === null) {
                e.preventDefault();
              }
            }}
            onFocus={(e) => e.currentTarget.select()}
          />
          <span className="exits-qw-enter__suffix" aria-hidden>
            {unitSuffix}
          </span>
        </span>
      ) : (
        <div className="exits-qw-stepper" data-testid={`${testId}-stepper`}>
          <ExitsPillStepper
            size="full"
            value={displayStepper}
            unitSuffix={unitSuffix}
            decreaseLabel={decreaseLabel}
            increaseLabel={increaseLabel}
            disabled={disabled}
            decrementDisabled={!canDecrement}
            incrementDisabled={!canIncrement}
            onDecrement={() => applyStepper(-1)}
            onIncrement={() => applyStepper(1)}
            metrics={{
              buttonPx: metrics.stepperButtonPx,
              iconPx: metrics.stepperIconPx,
              iconStroke: metrics.stepperIconStroke,
              valueFontPx: metrics.stepperValueFontPx,
              valueWeight: metrics.stepperValueWeight,
            }}
            testId={testId}
            omitRootTestId
          />
        </div>
      )}
    </div>
  );
}
