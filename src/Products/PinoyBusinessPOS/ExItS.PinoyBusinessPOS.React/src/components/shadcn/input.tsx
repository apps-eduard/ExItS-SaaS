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
  INPUT_FOCUS_MOTION_DEFAULT,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import "@/components/shadcn/input-focus-motion.css";

/**
 * ExItS shadcn Input — sizes match Button: sm 36px · md/default 40px · lg 48px
 * Focus default: single 2px ring (no border-ring + thick ring double stack).
 * Optional `focusMotion` presets (default `none`) — decorative focus border only.
 */
const inputVariants = cva(
  [
    "exits-input w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none",
    "transition-[color,box-shadow,border-color,background-color] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)]",
    "selection:bg-primary selection:text-primary-foreground",
    "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    "placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
    "hover:border-ring/40",
    "focus-visible:border-input focus-visible:ring-2 focus-visible:ring-ring/45",
    "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 dark:aria-invalid:ring-destructive/35",
    "motion-reduce:transition-none",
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
  /** Decorative focus-border preset. Default `none` keeps legacy focus ring. */
  focusMotion?: InputFocusMotion;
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
  focusMotion = INPUT_FOCUS_MOTION_DEFAULT,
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
    decorative && (focusMotion === "running" || focusMotion === "underline");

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
    if (!decorative || focusMotion !== "running") {
      cancelRunRaf();
      setRunning(false);
    }
  }, [cancelRunRaf, decorative, focusMotion]);

  const handleFocus = React.useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      if (event.defaultPrevented || !decorative || focusMotion !== "running") {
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

  return (
    <span
      className="exits-input-shell"
      data-slot="input-shell"
      data-focus-motion={focusMotion}
      data-running={
        focusMotion === "running" && running ? "true" : undefined
      }
      onAnimationEnd={
        focusMotion === "running" ? handleShellAnimationEnd : undefined
      }
    >
      {inputEl}
    </span>
  );
}

export { Input, inputVariants };
export type { InputFocusMotion };
