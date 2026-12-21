import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { Shine } from "@animate-ui/react/primitives/effects/shine";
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
  BUTTON_MOTION_DEFAULT,
  BUTTON_MOTION_RIPPLE_MS,
  BUTTON_MOTION_SHIMMER_MS,
  type ButtonMotion,
} from "@/components/shadcn/button-motion";
import { ButtonContainedRipple } from "@/components/shadcn/button-contained-ripple";
import {
  mapControlSizeToButtonSize,
  resolveButtonAppearance,
  resolveButtonElevation,
  resolveButtonGradientDirection,
  resolveButtonTone,
  type ButtonAppearance,
  type ButtonElevation,
  type ButtonGradientDirectionProp,
  type ButtonSizeToken,
  type ButtonTone,
  type ButtonVariant,
} from "@/components/shadcn/button-foundation";
import "@/components/shadcn/button-motion.css";
import "@/components/shadcn/button-foundation.css";

/**
 * ExItS 2030 Button Foundation
 * Appearances: solid · raised · soft · outline · soft-outline · neutral · ghost · gradient
 * Sizes: xs 28/12 · sm 32/13 · md 40/14 · lg 48/16 · xl 56/16 (MD = Field)
 * Shape: Soft | Pill (Auto / Custom). Tone · Elevation · Motion independent.
 */
const buttonVariants = cva(
  [
    "exits-button inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap outline-none",
    "border border-transparent",
    "transition-[background-color,color,box-shadow,border-color,opacity,transform,filter] duration-[120ms] ease-[cubic-bezier(0.215,0.61,0.355,1)]",
    "focus-visible:ring-2 focus-visible:ring-ring/45",
    "disabled:pointer-events-none",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    /* MD icon default 18px — ladder 14/16/18/20/24 */
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem]",
    "motion-reduce:transition-none",
  ].join(" "),
  {
    variants: {
      size: {
        xs: "h-7 gap-1 rounded-md px-2.5 text-[12px] has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 rounded-md px-3 text-[13px] has-[>svg]:px-2.5 [&_svg:not([class*='size-'])]:size-4",
        md: "h-10 gap-2 rounded-md px-4 text-sm [&_svg:not([class*='size-'])]:size-[1.125rem]",
        default:
          "h-10 gap-2 rounded-md px-4 text-sm [&_svg:not([class*='size-'])]:size-[1.125rem]",
        lg: "h-12 gap-2 rounded-md px-6 text-base has-[>svg]:px-4 [&_svg:not([class*='size-'])]:size-5",
        xl: "h-14 gap-2.5 rounded-md px-7 text-base has-[>svg]:px-5 [&_svg:not([class*='size-'])]:size-6",
        "icon-xs": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 rounded-md [&_svg:not([class*='size-'])]:size-4",
        icon: "size-10 rounded-md [&_svg:not([class*='size-'])]:size-[1.125rem]",
        "icon-lg": "size-12 rounded-md [&_svg:not([class*='size-'])]:size-5",
        "icon-xl": "size-14 rounded-md [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

type ButtonOwnProps = Omit<VariantProps<typeof buttonVariants>, "size"> & {
  asChild?: boolean;
  /**
   * Visual treatment. Foundation: solid|raised|soft|outline|soft-outline|neutral|ghost|gradient.
   * Legacy aliases: default → solid · secondary → soft · destructive → solid+danger · ghost · outline · link.
   */
  variant?: ButtonVariant;
  /** Semantic color — independent of appearance. */
  tone?: ButtonTone;
  /** Elevation — independent; locked default none (Raised keeps Auto lift). */
  elevation?: ButtonElevation;
  /**
   * Gradient direction when appearance is gradient.
   * `auto` → Diagonal 135°. Ignored for non-gradient appearances.
   */
  gradientDirection?: ButtonGradientDirectionProp;
  /**
   * Control size. `auto` inherits Appearance size/density.
   * Ladder: xs 28 · sm 32 · md/default 40 · lg 48 · xl 56 (+ icon*).
   */
  size?: ExitsSizeProp | ButtonSizeToken | null;
  density?: ExitsDensityProp;
  /**
   * Shape inheritance. `auto` follows global Button shape;
   * Foundation Custom: soft | pill (standard still honored when inherited).
   */
  shape?: ExitsShapeProp;
  /** Decorative interaction preset. Locked default `press`. */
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

function isIconSize(size: string | null | undefined): boolean {
  return (
    size === "icon" ||
    size === "icon-xs" ||
    size === "icon-sm" ||
    size === "icon-lg" ||
    size === "icon-xl"
  );
}

function Button({
  className,
  variant = "default",
  tone: toneProp,
  elevation: elevationProp = "auto",
  gradientDirection: gradientDirectionProp = "auto",
  size: sizeProp = "default",
  density = "auto",
  shape = "auto",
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
  const appearanceCtx = useExitsAppearance();
  const resolvedAppearance = resolveButtonAppearance(variant);
  const resolvedTone = resolveButtonTone(variant, toneProp);
  const resolvedElevation = resolveButtonElevation(
    elevationProp,
    resolvedAppearance,
  );
  const resolvedGradientDirection = resolveButtonGradientDirection(
    gradientDirectionProp,
  );

  const finalSize: ButtonSizeToken = (() => {
    if (isIconSize(sizeProp as string)) return sizeProp as ButtonSizeToken;
    if (sizeProp === "xs" || sizeProp === "xl") return sizeProp;
    if (sizeProp === "sm" || sizeProp === "lg" || sizeProp === "md") {
      return sizeProp;
    }
    if (sizeProp === "auto") {
      return mapControlSizeToButtonSize(
        resolveControlSize({
          size: "auto",
          density,
          appearance: appearanceCtx,
          fallback: "default",
        }),
      );
    }
    // omit / "default" → MD (40px) — aligns with Unified Field Foundation
    return "md";
  })();

  const mergedStyle = mergeShapeStyle("button", shape, style);
  const shapeAttr = shapeDataAttr(shape);
  const localRef = React.useRef<HTMLButtonElement | null>(null);
  const setRefs = composeRefs(ref as React.Ref<HTMLButtonElement>, localRef);
  const [flipping, setFlipping] = React.useState(false);
  const flipRafRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);
  const effectsActive = !reduceMotion && !disabled && motionPreset !== "none";

  const cancelFlipRaf = React.useCallback(() => {
    if (flipRafRef.current != null) {
      cancelAnimationFrame(flipRafRef.current);
      flipRafRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelFlipRaf();
    };
  }, [cancelFlipRaf]);

  React.useEffect(() => {
    if (reduceMotion || disabled) {
      cancelFlipRaf();
      setFlipping(false);
    }
  }, [cancelFlipRaf, reduceMotion, disabled]);

  const resolvedMotion: ButtonMotion =
    asChild &&
    motionPreset !== "none" &&
    motionPreset !== "press" &&
    effectsActive
      ? "press"
      : motionPreset;

  const classes = cn(
    buttonVariants({
      size: finalSize as VariantProps<typeof buttonVariants>["size"],
    }),
    className,
  );

  const foundationAttrs = {
    "data-slot": "button" as const,
    "data-variant": variant,
    "data-appearance": resolvedAppearance as ButtonAppearance,
    "data-tone": resolvedTone,
    "data-elevation": resolvedElevation as ButtonElevation,
    "data-gradient-direction":
      resolvedAppearance === "gradient" ? resolvedGradientDirection : undefined,
    "data-size": finalSize,
    "data-exs-shape": shapeAttr,
  };

  const handleFlipClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || reduceMotion || disabled) return;
      if (flipping) {
        setFlipping(false);
        cancelFlipRaf();
        flipRafRef.current = requestAnimationFrame(() => {
          flipRafRef.current = null;
          if (!mountedRef.current || reduceMotion) return;
          setFlipping(true);
        });
        return;
      }
      setFlipping(true);
    },
    [cancelFlipRaf, disabled, flipping, onClick, reduceMotion],
  );

  const handleFlipAnimationEnd = React.useCallback(
    (event: React.AnimationEvent<HTMLButtonElement>) => {
      if (event.target !== event.currentTarget) return;
      setFlipping(false);
    },
    [],
  );

  if (resolvedMotion === "flip" && !asChild) {
    return (
      <button
        ref={setRefs}
        type={type}
        className={classes}
        disabled={disabled}
        onClick={handleFlipClick}
        onAnimationEnd={handleFlipAnimationEnd}
        style={mergedStyle}
        data-motion="flip"
        data-flipping={flipping && !reduceMotion && !disabled ? "true" : undefined}
        {...foundationAttrs}
        {...props}
      >
        {children}
      </button>
    );
  }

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
        style={mergedStyle}
        data-motion={pressActive ? "press" : resolvedMotion === "none" ? "none" : resolvedMotion}
        {...foundationAttrs}
        {...props}
      >
        {children}
      </Comp>
    );
  }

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
          style={mergedStyle}
          data-motion="shimmer"
          {...foundationAttrs}
          {...props}
        >
          {children}
        </button>
      </Shine>
    );
  }

  if (resolvedMotion === "ripple") {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={setRefs}
        type={asChild ? undefined : type}
        className={classes}
        disabled={disabled}
        onClick={onClick}
        style={mergedStyle}
        data-motion="ripple"
        {...foundationAttrs}
        {...props}
      >
        <ButtonContainedRipple
          hostRef={localRef}
          disabled={!effectsActive}
          durationMs={BUTTON_MOTION_RIPPLE_MS}
          color="color-mix(in srgb, currentColor 45%, transparent)"
        />
        {children}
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
      style={mergedStyle}
      data-motion={resolvedMotion}
      {...foundationAttrs}
      {...props}
    >
      {children}
    </Comp>
  );
}

export { Button, buttonVariants };
export type {
  ButtonMotion,
  ButtonAppearance,
  ButtonTone,
  ButtonElevation,
  ButtonVariant,
  ButtonGradientDirectionProp,
};
