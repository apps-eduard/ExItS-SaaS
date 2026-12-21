import * as React from "react";
import { cn } from "@/lib/utils";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import {
  CARD_MOTION_DEFAULT,
  type CardMotion,
} from "@/components/shadcn/card-motion";
import "@/components/shadcn/card-motion.css";

type CardOwnProps = {
  /**
   * `auto` (default) → semantic `--exs-radius-card` (Soft). Not globally inherited.
   * standard|soft|pill is a local Custom override only.
   */
  shape?: ExitsShapeProp;
  /** Decorative / interaction preset. Default `none` keeps static cards. */
  motion?: CardMotion;
  /**
   * Semantic interactive surface (role=button, keyboard Enter/Space).
   * Prefer for press / flip / expand. Does not change the host element tag.
   */
  interactive?: boolean;
  /** Controlled flip face (motion="flip"). */
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Controlled expand panel (motion="expand"). */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
};

type CardProps = React.ComponentProps<"div"> & CardOwnProps;

function Card({
  className,
  shape = "auto",
  motion: motionPreset = CARD_MOTION_DEFAULT,
  interactive = false,
  flipped: flippedProp,
  defaultFlipped = false,
  onFlippedChange,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  onClick,
  onKeyDown,
  onAnimationEnd,
  role,
  tabIndex,
  style,
  children,
  ...props
}: CardProps) {
  const reduceMotion = useExitsReducedMotion();
  const effectsActive = !reduceMotion && motionPreset !== "none";
  const mergedStyle = mergeShapeStyle("card", shape, style);
  const shapeAttr = shapeDataAttr(shape);

  const [revealing, setRevealing] = React.useState(
    () => motionPreset === "reveal" && !reduceMotion,
  );
  const [flippedUncontrolled, setFlippedUncontrolled] =
    React.useState(defaultFlipped);
  const [expandedUncontrolled, setExpandedUncontrolled] =
    React.useState(defaultExpanded);

  const flipped =
    flippedProp !== undefined ? flippedProp : flippedUncontrolled;
  const expanded =
    expandedProp !== undefined ? expandedProp : expandedUncontrolled;

  React.useEffect(() => {
    if (motionPreset === "reveal" && !reduceMotion) {
      setRevealing(true);
    } else {
      setRevealing(false);
    }
  }, [motionPreset, reduceMotion]);

  const setFlipped = React.useCallback(
    (next: boolean) => {
      if (flippedProp === undefined) setFlippedUncontrolled(next);
      onFlippedChange?.(next);
    },
    [flippedProp, onFlippedChange],
  );

  const setExpanded = React.useCallback(
    (next: boolean) => {
      if (expandedProp === undefined) setExpandedUncontrolled(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange],
  );

  const isInteractive =
    interactive ||
    motionPreset === "press" ||
    motionPreset === "flip" ||
    motionPreset === "expand";

  const disabled =
    props["aria-disabled"] === true || props["aria-disabled"] === "true";

  const handleActivate = React.useCallback(() => {
    if (disabled) return;
    if (motionPreset === "flip") {
      setFlipped(!flipped);
    } else if (motionPreset === "expand") {
      setExpanded(!expanded);
    }
  }, [disabled, expanded, flipped, motionPreset, setExpanded, setFlipped]);

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;
      if (motionPreset === "flip" || motionPreset === "expand") {
        handleActivate();
      }
    },
    [disabled, handleActivate, motionPreset, onClick],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || !isInteractive || disabled) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (motionPreset === "flip" || motionPreset === "expand") {
          handleActivate();
        }
        onClick?.(event as unknown as React.MouseEvent<HTMLDivElement>);
      }
    },
    [disabled, handleActivate, isInteractive, motionPreset, onClick, onKeyDown],
  );

  const handleRevealEnd = React.useCallback(
    (event: React.AnimationEvent<HTMLDivElement>) => {
      onAnimationEnd?.(event);
      if (event.target !== event.currentTarget) return;
      setRevealing(false);
    },
    [onAnimationEnd],
  );

  return (
    <div
      data-slot="card"
      data-exs-shape={shapeAttr}
      data-motion={motionPreset}
      data-interactive={isInteractive ? "true" : undefined}
      data-revealing={
        motionPreset === "reveal" && revealing && effectsActive
          ? "true"
          : undefined
      }
      data-flipped={motionPreset === "flip" && flipped ? "true" : undefined}
      data-expanded={
        motionPreset === "expand" && expanded ? "true" : undefined
      }
      role={isInteractive ? "button" : role}
      tabIndex={isInteractive ? (tabIndex ?? 0) : tabIndex}
      className={cn(
        "exits-card flex flex-col gap-6 rounded-[var(--exs-radius-card,0.75rem)] border bg-card py-6 text-card-foreground shadow-sm",
        className,
      )}
      style={mergedStyle}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onAnimationEnd={
        motionPreset === "reveal" ? handleRevealEnd : onAnimationEnd
      }
      {...props}
    >
      {children}
    </div>
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  );
}

/** Front / back face markers for `motion="flip"`. */
function CardFace({
  face,
  className,
  ...props
}: React.ComponentProps<"div"> & { face: "front" | "back" }) {
  return (
    <div
      data-card-face={face}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    />
  );
}

/** Collapsible region for `motion="expand"`. */
function CardExpandPanel({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div data-card-expand-panel className={cn(className)} {...props}>
      <div>{children}</div>
    </div>
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  CardFace,
  CardExpandPanel,
};
export type { CardMotion, CardProps };
