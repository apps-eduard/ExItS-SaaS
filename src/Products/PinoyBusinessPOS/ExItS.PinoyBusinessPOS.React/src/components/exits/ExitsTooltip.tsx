"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import {
  TOOLTIP_GLOBAL_DEFAULT_PLACEMENT,
  TOOLTIP_GLOBAL_FOCUS_DELAY_MS,
  TOOLTIP_GLOBAL_GAP_PX,
  TOOLTIP_GLOBAL_HOVER_DELAY_MS,
} from "@/features/ui-standards/tooltip-global-default";
import {
  exitsTooltipEnterTransition,
  exitsTooltipExitTransition,
} from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-tooltip.css";

export type ExitsTooltipPlacement = "top" | "bottom" | "start" | "end";

type ExitsTooltipProps = {
  content: string;
  children: ReactElement;
  /** When true, tooltip never opens (expanded labels / parent overlay open). */
  disabled?: boolean;
  placement?: ExitsTooltipPlacement;
  className?: string;
  contentClassName?: string;
  testId?: string;
};

function mapSide(placement: ExitsTooltipPlacement): "top" | "bottom" | "left" | "right" {
  const rtl =
    typeof document !== "undefined" && document.documentElement.getAttribute("dir") === "rtl";
  switch (placement) {
    case "start":
      return rtl ? "right" : "left";
    case "end":
      return rtl ? "left" : "right";
    case "bottom":
      return "bottom";
    default:
      return "top";
  }
}

/**
 * Authoritative ExItS tooltip — Animate UI Radix (`components/shadcn/tooltip`).
 * Pages pass label text and optional placement only.
 */
export function ExitsTooltip({
  content,
  children,
  disabled = false,
  placement = TOOLTIP_GLOBAL_DEFAULT_PLACEMENT,
  className,
  contentClassName,
  testId = "exits-tooltip",
}: ExitsTooltipProps) {
  const location = useLocation();
  const reduceMotion = useExitsReducedMotion();
  const [open, setOpen] = useState(false);
  const openTimer = useRef<number | null>(null);

  const clearOpenTimer = () => {
    if (openTimer.current != null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };

  const close = () => {
    clearOpenTimer();
    setOpen(false);
  };

  const scheduleOpen = (delayMs: number) => {
    if (disabled || !content.trim()) {
      return;
    }
    clearOpenTimer();
    openTimer.current = window.setTimeout(() => setOpen(true), delayMs);
  };

  useEffect(() => close(), [location.pathname]);

  useEffect(() => {
    if (disabled) {
      close();
    }
  }, [disabled]);

  useEffect(() => () => clearOpenTimer(), []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const dismissIfOverlay = () => {
      if (
        document.querySelector(
          '[role="alertdialog"][data-state="open"], [role="dialog"][data-state="open"]',
        )
      ) {
        close();
      }
    };
    const observer = new MutationObserver(dismissIfOverlay);
    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-state"],
    });
    dismissIfOverlay();
    return () => observer.disconnect();
  }, [open]);

  if (!isValidElement(children)) {
    return children as ReactNode;
  }

  const child = children as ReactElement<{
    className?: string;
    onMouseEnter?: (event: MouseEvent) => void;
    onMouseLeave?: (event: MouseEvent) => void;
    onFocus?: (event: FocusEvent) => void;
    onBlur?: (event: FocusEvent) => void;
    onPointerDown?: (event: PointerEvent) => void;
    onClick?: (event: MouseEvent) => void;
  }>;

  const trigger = cloneElement(child, {
    className: cn(child.props.className, className),
    onMouseEnter: (event: MouseEvent) => {
      child.props.onMouseEnter?.(event);
      scheduleOpen(TOOLTIP_GLOBAL_HOVER_DELAY_MS);
    },
    onMouseLeave: (event: MouseEvent) => {
      child.props.onMouseLeave?.(event);
      close();
    },
    onFocus: (event: FocusEvent) => {
      child.props.onFocus?.(event);
      scheduleOpen(TOOLTIP_GLOBAL_FOCUS_DELAY_MS);
    },
    onBlur: (event: FocusEvent) => {
      child.props.onBlur?.(event);
      close();
    },
    onPointerDown: (event: PointerEvent) => {
      child.props.onPointerDown?.(event);
      close();
    },
    onClick: (event: MouseEvent) => {
      child.props.onClick?.(event);
      close();
    },
  });

  return (
    <Tooltip open={disabled ? false : open} onOpenChange={setOpen} delayDuration={0}>
      <TooltipTrigger asChild>{trigger}</TooltipTrigger>
      <TooltipContent
        showArrow
        side={mapSide(placement)}
        sideOffset={TOOLTIP_GLOBAL_GAP_PX}
        avoidCollisions
        className={cn("exits-tooltip", contentClassName)}
        data-testid={testId}
        data-shell="solid"
        data-placement={placement}
        transition={reduceMotion ? undefined : exitsTooltipEnterTransition}
        exitTransition={reduceMotion ? undefined : exitsTooltipExitTransition}
        onEscapeKeyDown={close}
        onPointerDownOutside={close}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

export const EXITS_TOOLTIP_HOVER_DELAY_MS = TOOLTIP_GLOBAL_HOVER_DELAY_MS;