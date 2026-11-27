import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * ExItS shadcn Textarea — field radius / focus ring aligned with Input.
 */
const textareaVariants = cva(
  [
    "exits-textarea flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none",
    "transition-[color,box-shadow,border-color,background-color] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)]",
    "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
    "hover:border-ring/40",
    "focus-visible:border-input focus-visible:ring-2 focus-visible:ring-ring/45",
    "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 dark:aria-invalid:ring-destructive/35",
    "motion-reduce:transition-none",
  ],
  {
    variants: {
      size: {
        sm: "min-h-14 px-2.5 py-1.5 text-sm",
        default: "min-h-16 px-3 py-2",
        md: "min-h-16 px-3 py-2",
        lg: "min-h-24 px-3 py-2.5 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export type TextareaProps = React.ComponentProps<"textarea"> &
  VariantProps<typeof textareaVariants>;

function Textarea({ className, size, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(textareaVariants({ size }), className)}
      {...props}
    />
  );
}

export { Textarea };
