import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/shadcn/label";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { useResolvedFieldFocusMotion } from "@/lib/design/exits-field-focus-context";
import type { FieldFocusMotionProp } from "@/features/ui-standards/field-focus-global-default";
import {
  inputFocusMotionUsesSignatureAccent,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import {
  LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL,
  LARGE_CURRENCY_INPUT_FOCUS_MOTION,
} from "@/features/ui-standards/large-currency-input-global-default";
import "@/components/shadcn/input-focus-motion.css";
import "@/components/exits/exits-large-currency-field.css";

export type ExitsLargeCurrencyInputProps = Omit<
  React.ComponentProps<"input">,
  "size"
> & {
  label?: React.ReactNode;
  labelRequired?: boolean;
  currencySymbol?: string;
  shape?: ExitsShapeProp;
  focusMotion?: FieldFocusMotionProp | InputFocusMotion;
  wrapperClassName?: string;
  testId?: string;
};

/**
 * Locked large money field — 64px · 32px semibold tabular · prefix inside shell.
 * Command: `ext large-currency-input global-default`
 */
export function ExitsLargeCurrencyInput({
  id,
  label,
  labelRequired,
  className,
  wrapperClassName,
  currencySymbol = LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL,
  shape = "auto",
  focusMotion: focusMotionProp = "auto",
  disabled,
  style,
  testId,
  ...props
}: ExitsLargeCurrencyInputProps) {
  const reduceMotion = useExitsReducedMotion();
  const focusMotion = useResolvedFieldFocusMotion(focusMotionProp);
  const mergedStyle = mergeShapeStyle("field", shape, style);
  const shapeAttr = shapeDataAttr(shape);

  const decorative =
    !reduceMotion &&
    !disabled &&
    focusMotion !== "none" &&
    props["aria-invalid"] !== true &&
    props["aria-invalid"] !== "true";

  const resolvedMotion: InputFocusMotion = decorative
    ? focusMotion
    : LARGE_CURRENCY_INPUT_FOCUS_MOTION;

  const shellMotion =
    decorative && inputFocusMotionUsesSignatureAccent(focusMotion)
      ? focusMotion
      : LARGE_CURRENCY_INPUT_FOCUS_MOTION;

  /* Shell owns Field Shape radius; inner input stays square so type stays centered. */
  const shellRadius =
    mergedStyle &&
    typeof mergedStyle === "object" &&
    "borderRadius" in mergedStyle
      ? { borderRadius: mergedStyle.borderRadius as string | number }
      : undefined;
  const inputStyle = (() => {
    if (!mergedStyle || typeof mergedStyle !== "object") return style;
    const next = { ...mergedStyle } as React.CSSProperties;
    delete next.borderRadius;
    return Object.keys(next).length > 0 ? next : style;
  })();

  const field = (
    <span
      className={cn(
        "exits-input-shell exits-large-currency-field",
        wrapperClassName,
      )}
      data-slot="large-currency-shell"
      data-focus-motion={shellMotion}
      data-exs-shape={shapeAttr}
      style={shellRadius}
    >
      <span className="exits-large-currency-field__prefix" aria-hidden>
        {currencySymbol}
      </span>
      <input
        {...props}
        id={id}
        disabled={disabled}
        data-exits-field=""
        data-slot="large-currency-input"
        data-exs-shape={shapeAttr}
        data-focus-motion={resolvedMotion}
        data-testid={testId}
        inputMode={props.inputMode ?? "decimal"}
        autoComplete={props.autoComplete ?? "off"}
        className={cn("exits-input exits-large-currency-field__input", className)}
        style={inputStyle}
      />
    </span>
  );

  if (!label) {
    return field;
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id} required={labelRequired} className="text-sm font-medium">
        {label}
      </Label>
      {field}
    </div>
  );
}