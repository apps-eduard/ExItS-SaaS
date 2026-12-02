import * as React from "react"
import { cn } from "@/lib/utils"
import { Label as LabelPrimitive } from "radix-ui"

/** LOCKED — label → required asterisk gap. */
export const LABEL_REQUIRED_GAP_PX = 3

/** LOCKED — required asterisk font size. */
export const LABEL_REQUIRED_MARK_SIZE_PX = 12

/**
 * LOCKED required mark — semantic red, 12px, baseline-aligned, inline with label.
 * Prefer `<Label required>`; export for custom label layouts.
 */
function ExitsRequiredMark({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="required-mark"
      className={cn(
        "exits-required-mark text-[12px] leading-none text-destructive",
        className,
      )}
      aria-hidden
      {...props}
    >
      *
    </span>
  )
}

type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> & {
  /** When true, appends the locked required asterisk (*). */
  required?: boolean
}

function Label({
  className,
  required = false,
  children,
  ...props
}: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      data-required={required ? "true" : undefined}
      className={cn(
        "inline-flex text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        required
          ? "items-baseline gap-[3px]"
          : "items-center gap-2",
        className,
      )}
      {...props}
    >
      {children}
      {required ? <ExitsRequiredMark /> : null}
    </LabelPrimitive.Root>
  )
}

export { Label, ExitsRequiredMark }
