"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  MORE_BUTTON_APPEARANCE,
  MORE_BUTTON_ELEVATION,
  MORE_BUTTON_ICON_STROKE,
  MORE_BUTTON_MOTION,
  MORE_BUTTON_SHAPE,
  MORE_BUTTON_TONE,
  MORE_BUTTON_TOOLTIP,
} from "@/features/ui-standards/more-button-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-more-button.css";

export type ExitsMoreButtonProps = {
  /** Accessible name (default: More actions). */
  label?: string;
  className?: string;
  "data-testid"?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "color">;

/**
 * Locked Soft Primary circular More trigger (Button only — wrap with ExitsTooltip at call site).
 * Visual 32×32 Pill · 18px ellipsis · Press · 44px touch · shape ignores Preferences Soft/Standard.
 */
export const ExitsMoreButton = forwardRef<HTMLButtonElement, ExitsMoreButtonProps>(
  function ExitsMoreButton(
    {
      label = MORE_BUTTON_TOOLTIP,
      className,
      "data-testid": testId = "exits-more-button",
      type = "button",
      ...rest
    },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        type={type}
        size="icon-sm"
        shape={MORE_BUTTON_SHAPE}
        variant={MORE_BUTTON_APPEARANCE}
        tone={MORE_BUTTON_TONE}
        motion={MORE_BUTTON_MOTION}
        elevation={MORE_BUTTON_ELEVATION}
        aria-label={label}
        data-testid={testId}
        className={cn("exits-more-button", className)}
        {...rest}
      >
        <MoreHorizontal
          className="exits-more-button__icon"
          strokeWidth={MORE_BUTTON_ICON_STROKE}
          aria-hidden
        />
      </Button>
    );
  },
);
