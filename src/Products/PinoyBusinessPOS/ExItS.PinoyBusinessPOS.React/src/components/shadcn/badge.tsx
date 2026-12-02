import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import {
  BADGE_FOUNDATION_DEFAULT_APPEARANCE,
  BADGE_FOUNDATION_DEFAULT_SHAPE,
  BADGE_FOUNDATION_DEFAULT_SIZE,
  type BadgeFoundationSize,
} from "@/features/ui-standards/badge-foundation-global-default";
import {
  type ExitsSemanticAppearance,
  type ExitsSemanticTone,
} from "@/lib/design-system/exits-semantic-tones";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import { cn } from "@/lib/utils";
import "@/components/shadcn/badge-foundation.css";

const badgeVariants = cva(
  /* Geometry owned by badge-foundation.css — keep color/variant classes only */
  "exits-badge border-transparent",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "bg-destructive text-white focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
        outline:
          "border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "[a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "text-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean;
    /** Semantic status family — independent of primary palette. */
    tone?: ExitsSemanticTone;
    /**
     * soft (default) | solid (Accent + white) | outline
     * Used when `tone` is set.
     */
    appearance?: ExitsSemanticAppearance;
    /**
     * Locked Badge Foundation size ladder.
     * XS 20px · SM 24px (default) · MD 28px · weight 600
     */
    size?: BadgeFoundationSize;
    /**
     * Shape inheritance. `auto` (default) follows Preferences Badge radius.
     * Soft / Pill are Custom overrides only when explicitly requested.
     */
    shape?: ExitsShapeProp;
  };

function Badge({
  className,
  variant = "default",
  tone,
  appearance = BADGE_FOUNDATION_DEFAULT_APPEARANCE,
  size = BADGE_FOUNDATION_DEFAULT_SIZE,
  shape = BADGE_FOUNDATION_DEFAULT_SHAPE,
  style,
  asChild = false,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const semantic = Boolean(tone);
  const mergedStyle = mergeShapeStyle("badge", shape, style);

  return (
    <Comp
      data-slot="badge"
      data-variant={semantic ? undefined : variant}
      data-tone={tone}
      data-appearance={tone ? appearance : undefined}
      data-size={size}
      data-exs-shape={shapeDataAttr(shape)}
      style={mergedStyle}
      className={cn(
        semantic ? "exits-badge" : badgeVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
