import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { EXITS_FIELD_SURFACE_CLASS } from "@/components/exits/exits-field-appearance";
import { useExitsAppearance } from "@/lib/design/exits-appearance-context";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { useResolvedFieldFocusMotion } from "@/lib/design/exits-field-focus-context";
import {
  inputFocusMotionUsesRunning,
  inputFocusMotionUsesSignatureAccent,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import type { FieldFocusMotionProp } from "@/features/ui-standards/field-focus-global-default";
import {
  mergeShapeStyle,
  resolveControlSize,
  shapeDataAttr,
  type ExitsDensityProp,
  type ExitsShapeProp,
  type ExitsSizeProp,
} from "@/lib/design/exits-token-inheritance";
import "@/components/shadcn/input-focus-motion.css";

/**
 * ExItS shadcn Textarea — unified field surface; multiline min-height exception.
 * Focus inherits global Signature Accent Edge via `focusMotion="auto"`.
 */
const textareaVariants = cva(
  [
    /* Two visible lines by default — locked min 64px; grow with content via rows/CSS */
    "exits-textarea exits-input flex w-full min-h-[var(--exs-field-textarea-min-height,4rem)] px-3 py-2",
    EXITS_FIELD_SURFACE_CLASS,
  ],
  {
    variants: {
      size: {
        sm: "min-h-14 py-1.5",
        default: "min-h-[var(--exs-field-textarea-min-height,4rem)]",
        md: "min-h-[var(--exs-field-textarea-min-height,4rem)]",
        lg: "min-h-24 py-2.5 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

type TextareaOwnProps = Omit<VariantProps<typeof textareaVariants>, "size"> & {
  size?: ExitsSizeProp | null;
  density?: ExitsDensityProp;
  shape?: ExitsShapeProp;
  focusMotion?: FieldFocusMotionProp | InputFocusMotion;
};

export type TextareaProps = Omit<React.ComponentProps<"textarea">, "size"> &
  TextareaOwnProps;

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

/**
 * Multiline Soft lock — Soft 12px radius, independent of Preferences Field Shape.
 * Never Pill (capsule multiline is unusable).
 */
const TEXTAREA_FIXED_SHAPE: ExitsShapeProp = "soft";

function resolveTextareaShape(shape: ExitsShapeProp | undefined): ExitsShapeProp {
  if (!shape || shape === "auto" || shape === "pill") return TEXTAREA_FIXED_SHAPE;
  return shape;
}

function Textarea({
  className,
  size: sizeProp = "default",
  density = "auto",
  shape = TEXTAREA_FIXED_SHAPE,
  focusMotion: focusMotionProp = "auto",
  disabled,
  ref,
  onFocus,
  onBlur,
  style,
  ...props
}: TextareaProps) {
  const reduceMotion = useExitsReducedMotion();
  const appearance = useExitsAppearance();
  const focusMotion = useResolvedFieldFocusMotion(focusMotionProp);
  const size = resolveControlSize({
    size: sizeProp === "auto" || sizeProp == null ? "auto" : sizeProp,
    density,
    appearance,
    fallback: "default",
  });
  const resolvedShape = resolveTextareaShape(shape);
  const mergedStyle = mergeShapeStyle("field", resolvedShape, style);
  const shapeAttr = shapeDataAttr(resolvedShape);
  const localRef = React.useRef<HTMLTextAreaElement | null>(null);
  const setRefs = composeRefs(ref as React.Ref<HTMLTextAreaElement>, localRef);
  const [running, setRunning] = React.useState(false);
  const mountedRef = React.useRef(true);
  const runRafRef = React.useRef<number | null>(null);

  const decorative =
    !reduceMotion &&
    !disabled &&
    focusMotion !== "none" &&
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
    (event: React.FocusEvent<HTMLTextAreaElement>) => {
      onFocus?.(event);
      if (
        event.defaultPrevented ||
        !decorative ||
        !inputFocusMotionUsesRunning(focusMotion)
      ) {
        return;
      }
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
    (event: React.FocusEvent<HTMLTextAreaElement>) => {
      onBlur?.(event);
      setRunning(false);
    },
    [onBlur],
  );

  const handleShellAnimationEnd = React.useCallback(
    (event: React.AnimationEvent<HTMLSpanElement>) => {
      if (event.target !== event.currentTarget) return;
      const name = event.animationName || "";
      if (name && name !== "exits-input-run-accent") return;
      setRunning(false);
    },
    [],
  );

  const fieldEl = (
    <textarea
      ref={setRefs}
      data-slot="textarea"
      data-size={size}
      data-exs-shape={shapeAttr}
      data-exits-field=""
      data-focus-motion={
        resolvedMotion === "none" ? focusMotion : resolvedMotion
      }
      disabled={disabled}
      className={cn(textareaVariants({ size }), className)}
      style={mergedStyle}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    />
  );

  if (!needsShell) {
    return fieldEl;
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
      {fieldEl}
    </span>
  );
}

export { Textarea };
