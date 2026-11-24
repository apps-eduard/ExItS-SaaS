import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import {
  type ExitsSemanticAppearance,
  type ExitsSemanticTone,
} from "@/lib/design-system/exits-semantic-tones";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow,background-color,border-color] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "rounded-[var(--exs-radius-badge)] bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "rounded-[var(--exs-radius-badge)] bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "rounded-[var(--exs-radius-badge)] bg-destructive text-white focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
        outline:
          "rounded-[var(--exs-radius-badge)] border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        ghost: "rounded-[var(--exs-radius-badge)] [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        link: "rounded-[var(--exs-radius-badge)] text-primary underline-offset-4 [a&]:hover:underline",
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
    /** solid | soft | outline — used when `tone` is set (default soft). */
    appearance?: ExitsSemanticAppearance;
  };

function Badge({
  className,
  variant = "default",
  tone,
  appearance = "soft",
  asChild = false,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  const semantic = Boolean(tone);

  return (
    <Comp
      data-slot="badge"
      data-variant={semantic ? undefined : variant}
      data-tone={tone}
      data-appearance={tone ? appearance : undefined}
      className={cn(
        semantic
          ? "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden px-2 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3"
          : badgeVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
