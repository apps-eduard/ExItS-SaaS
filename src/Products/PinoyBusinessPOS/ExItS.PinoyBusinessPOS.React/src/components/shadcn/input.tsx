import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { useExitsAppearance } from "@/lib/design/exits-appearance-context";
import {
  mergeShapeStyle,
  resolveControlSize,
  shapeDataAttr,
  type ExitsDensityProp,
  type ExitsShapeProp,
  type ExitsSizeProp,
} from "@/lib/design/exits-token-inheritance";
import {
  inputFocusMotionUsesRunning,
  inputFocusMotionUsesSignatureAccent,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import { useResolvedFieldFocusMotion } from "@/lib/design/exits-field-focus-context";
import type { FieldFocusMotionProp } from "@/features/ui-standards/field-focus-global-default";
import { EXITS_FIELD_SURFACE_CLASS } from "@/components/exits/exits-field-appearance";
import "@/components/shadcn/input-focus-motion.css";

/**
 * ExItS shadcn Input — unified field appearance: 40px · 14px · 12px padding.
 * Focus: `auto` inherits global Signature Accent Edge (`field-focus-global-default`).
 * Custom overrides win; `none` opts out to the plain focus ring.
 */
const inputVariants = cva(
  [
    // ps/pe (not px) so leading/trailing icon padding (ps-9 / pe-9) merges cleanly
    "exits-input w-full min-w-0 ps-3 pe-3",
    EXITS_FIELD_SURFACE_CLASS,
    "selection:bg-primary selection:text-primary-foreground",
    "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    "disabled:pointer-events-none",
  ],
  {
    variants: {
      size: {
        sm: "h-9 py-1",
        default: "h-10 py-1",
        md: "h-10 py-1",
        lg: "h-12 py-2 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

type InputOwnProps = Omit<VariantProps<typeof inputVariants>, "size"> & {
  /** `auto` inherits Appearance size/density; concrete values are Custom. */
  size?: ExitsSizeProp | null;
  density?: ExitsDensityProp;
  /** `auto` (default) follows Field shape token; standard|soft|pill is Custom. */
  shape?: ExitsShapeProp;
  /**
   * Focus animation. `auto` (default) inherits Studio/global preset
   * (`FIELD_FOCUS_MOTION_DEFAULT` = Signature Accent Edge).
   */
  focusMotion?: FieldFocusMotionProp | InputFocusMotion;
};

export type InputProps = Omit<React.ComponentProps<"input">, "size"> & InputOwnProps;

function composeRefs<T>(
  ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}

function Input({
  className,
  type,
  size: sizeProp = "default",
  density = "auto",
  shape = "auto",
  focusMotion: focusMotionProp = "auto",
  disabled,
  readOnly,
  ref,
  onFocus,
  onBlur,
  onAnimationEnd,
  style,
  ...props
}: InputProps) {
  const reduceMotion = useExitsReducedMotion();
  const appearance = useExitsAppearance();
  const focusMotion = useResolvedFieldFocusMotion(focusMotionProp);
  const size = resolveControlSize({
    size: sizeProp === "auto" || sizeProp == null ? "auto" : sizeProp,
    density,
    appearance,
    fallback: "default",
  });
  const mergedStyle = mergeShapeStyle("field", shape, style);
  const shapeAttr = shapeDataAttr(shape);
  const localRef = React.useRef<HTMLInputElement | null>(null);
  const setRefs = composeRefs(ref as React.Ref<HTMLInputElement>, localRef);
  const [running, setRunning] = React.useState(false);
  const mountedRef = React.useRef(true);
  const runRafRef = React.useRef<number | null>(null);

  const decorative =
    !reduceMotion &&
    !disabled &&
    focusMotion !== "none" &&
    // Invalid state: keep native/validation ring; skip decorative travel
    props["aria-invalid"] !== true &&
    props["aria-invalid"] !== "true";

  const resolvedMotion: InputFocusMotion = decorative ? focusMotion : "none";
  const needsShell =
    decorative &&
    (focusMotion === "running" ||
      focusMotion === "underline" ||
      inputFocusMotionUsesSignatureAccent(focusMotion));

  const cancelRunRaf = React.useCallback(() => {
    if (runRafRef.current != null) {
      cancelAnimationFrame(runRafRef.current);
      runRafRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelRunRaf();
    };
  }, [cancelRunRaf]);

  React.useEffect(() => {
    if (!decorative || !inputFocusMotionUsesRunning(focusMotion)) {
      cancelRunRaf();
      setRunning(false);
    }
  }, [cancelRunRaf, decorative, focusMotion]);

  const handleFocus = React.useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      if (
        event.defaultPrevented ||
        !decorative ||
        !inputFocusMotionUsesRunning(focusMotion)
      ) {
        return;
      }
      // Restart one-shot perimeter: drop then re-apply so rapid focus/blur is clean
      setRunning(false);
      cancelRunRaf();
      runRafRef.current = requestAnimationFrame(() => {
        runRafRef.current = null;
        if (!mountedRef.current) return;
        setRunning(true);
      });
    },
    [cancelRunRaf, decorative, focusMotion, onFocus],
  );

  const handleBlur = React.useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(event);
      setRunning(false);
    },
    [onBlur],
  );

  const handleShellAnimationEnd = React.useCallback(
    (event: React.AnimationEvent<HTMLSpanElement>) => {
      // Shell only runs exits-input-run-accent; ignore bubbled child animations.
      if (event.target !== event.currentTarget) return;
      const name = event.animationName || "";
      if (name && name !== "exits-input-run-accent") return;
      setRunning(false);
    },
    [],
  );

  const inputEl = (
    <input
      ref={setRefs}
      type={type}
      data-slot="input"
      data-exits-field=""
      data-size={size}
      data-exs-shape={shapeAttr}
      data-focus-motion={resolvedMotion === "none" ? focusMotion : resolvedMotion}
      disabled={disabled}
      readOnly={readOnly}
      className={cn(inputVariants({ size }), className)}
      style={mergedStyle}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onAnimationEnd={onAnimationEnd}
      {...props}
    />
  );

  if (!needsShell) {
    return inputEl;
  }

  const shellRadius =
    mergedStyle &&
    typeof mergedStyle === "object" &&
    "borderRadius" in mergedStyle
      ? { borderRadius: mergedStyle.borderRadius as string | number }
      : undefined;

  return (
    <span
      className="exits-input-shell"
      data-slot="input-shell"
      data-focus-motion={focusMotion}
      data-exs-shape={shapeAttr}
      data-running={
        inputFocusMotionUsesRunning(focusMotion) && running
          ? "true"
          : undefined
      }
      style={shellRadius}
      onAnimationEnd={
        inputFocusMotionUsesRunning(focusMotion)
          ? handleShellAnimationEnd
          : undefined
      }
    >
      {inputEl}
    </span>
  );
}

export { Input, inputVariants };
export type { InputFocusMotion };
