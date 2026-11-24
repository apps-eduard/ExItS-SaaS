import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { Click } from "@animate-ui/react/primitives/effects/click";
import { Shine } from "@animate-ui/react/primitives/effects/shine";
import { cn } from "@/lib/utils";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import {
  BUTTON_MOTION_DEFAULT,
  BUTTON_MOTION_RIPPLE_MS,
  BUTTON_MOTION_SHIMMER_MS,
  type ButtonMotion,
} from "@/components/shadcn/button-motion";
import "@/components/shadcn/button-motion.css";

/**
 * ExItS shadcn Button — sizes aligned to foundation ladder:
 * sm 36px · md/default 40px · lg 48px
 * Focus: single 2px ring (no border-ring + thick ring double stack).
 *
 * Optional `motion` presets (default `none`) — interaction-triggered only.
 * - none / press / flip → CSS
 * - ripple → Animate UI Click (scoped; portal is pointer-events: none)
 * - shimmer → Animate UI Shine (enableOnTap, no loop)
 */
const buttonVariants = cva(
  "exits-button inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow,border-color,opacity,transform] duration-[120ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] outline-none focus-visible:ring-2 focus-visible:ring-ring/45 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/25 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        md: "h-10 px-4 py-2 has-[>svg]:px-3",
        lg: "h-12 rounded-md px-6 text-base has-[>svg]:px-4",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonOwnProps = VariantProps<typeof buttonVariants> & {
  asChild?: boolean;
  /** Decorative interaction preset. Default `none` keeps legacy appearance. */
  motion?: ButtonMotion;
};

type NativeButtonProps = Omit<React.ComponentProps<"button">, keyof ButtonOwnProps>;

export type ButtonProps = NativeButtonProps & ButtonOwnProps;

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

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  motion: motionPreset = BUTTON_MOTION_DEFAULT,
  disabled,
  ref,
  children,
  onClick,
  style,
  type = "button",
  ...props
}: ButtonProps) {
  const reduceMotion = useExitsReducedMotion();
  const localRef = React.useRef<HTMLButtonElement | null>(null);
  const setRefs = composeRefs(ref as React.Ref<HTMLButtonElement>, localRef);
  const [flipping, setFlipping] = React.useState(false);
  const effectsActive = !reduceMotion && !disabled && motionPreset !== "none";

  React.useEffect(() => {
    if (reduceMotion || disabled) setFlipping(false);
  }, [reduceMotion, disabled]);

  /**
   * asChild must stay a single Slot host (Link / Trigger composition).
   * Complex presets need overlays — degrade to press CSS.
   */
  const resolvedMotion: ButtonMotion =
    asChild && motionPreset !== "press" && motionPreset !== "none"
      ? effectsActive
        ? "press"
        : motionPreset === "none"
          ? "none"
          : "press"
      : motionPreset;

  const classes = cn(buttonVariants({ variant, size, className }));

  const handleFlipClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || reduceMotion || disabled) return;
      // Re-trigger: drop attribute then set on next frame so keyframes restart.
      if (flipping) {
        setFlipping(false);
        requestAnimationFrame(() => setFlipping(true));
        return;
      }
      setFlipping(true);
    },
    [disabled, flipping, onClick, reduceMotion],
  );

  const handleFlipAnimationEnd = React.useCallback(
    (event: React.AnimationEvent<HTMLButtonElement>) => {
      if (event.target !== event.currentTarget) return;
      setFlipping(false);
    },
    [],
  );

  // --- flip: CSS keyframe pulse (perspective baked into transform) ---
  if (resolvedMotion === "flip" && !asChild) {
    return (
      <button
        ref={setRefs}
        type={type}
        className={classes}
        disabled={disabled}
        onClick={handleFlipClick}
        onAnimationEnd={handleFlipAnimationEnd}
        style={style}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        data-motion="flip"
        data-flipping={flipping && !reduceMotion && !disabled ? "true" : undefined}
        {...props}
      >
        {children}
      </button>
    );
  }

  // --- none / press ---
  if (resolvedMotion === "none" || resolvedMotion === "press" || !effectsActive) {
    const Comp = asChild ? Slot.Root : "button";
    const pressActive = resolvedMotion === "press" && effectsActive;
    return (
      <Comp
        ref={setRefs}
        type={asChild ? undefined : type}
        className={classes}
        disabled={disabled}
        onClick={onClick}
        style={style}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        data-motion={pressActive ? "press" : resolvedMotion === "none" ? "none" : resolvedMotion}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  // --- shimmer: Animate UI Shine (tap-triggered, no loop) ---
  if (resolvedMotion === "shimmer") {
    return (
      <Shine
        asChild
        enableOnTap
        loop={false}
        duration={BUTTON_MOTION_SHIMMER_MS}
        opacity={0.28}
        color="color-mix(in srgb, var(--exs-primary-foreground, #fff) 70%, transparent)"
      >
        <button
          ref={setRefs}
          type={type}
          className={classes}
          disabled={disabled}
          onClick={onClick}
          style={style}
          data-slot="button"
          data-variant={variant}
          data-size={size}
          data-motion="shimmer"
          {...props}
        >
          {children}
        </button>
      </Shine>
    );
  }

  // --- ripple: Animate UI Click (scoped; portal ignores hits) ---
  if (resolvedMotion === "ripple") {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={setRefs}
        type={asChild ? undefined : type}
        className={classes}
        disabled={disabled}
        onClick={onClick}
        style={style}
        data-slot="button"
        data-variant={variant}
        data-size={size}
        data-motion="ripple"
        {...props}
      >
        {children}
        <Click
          variant="ripple"
          scope={localRef}
          disabled={!effectsActive}
          size={112}
          duration={BUTTON_MOTION_RIPPLE_MS}
          color="color-mix(in srgb, currentColor 55%, transparent)"
        />
      </Comp>
    );
  }

  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      ref={setRefs}
      type={asChild ? undefined : type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      style={style}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-motion={resolvedMotion}
      {...props}
    >
      {children}
    </Comp>
  );
}

export { Button, buttonVariants };
export type { ButtonMotion };
