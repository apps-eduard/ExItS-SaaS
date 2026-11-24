import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * ExItS shadcn Input — sizes match Button: sm 36px · md/default 40px · lg 48px
 * Focus: single 2px ring (no border-ring + thick ring double stack).
 */
const inputVariants = cva(
  [
    "w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none",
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

function Input({
  className,
  type,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size ?? "default"}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
}

export { Input, inputVariants };
