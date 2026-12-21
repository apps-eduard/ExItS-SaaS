"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Switch as SwitchPrimitive } from "@animate-ui/react/primitives/radix-ui";
import { exitsTween } from "@/lib/motion/exits-motion-presets";

/**
 * ExItS shadcn Switch — Animate UI thumb travel; CSS for track color + locked geometry.
 * Track width is fixed (never flex-grow). Thumb travel uses rem offsets matching that track
 * so checked/unchecked rest at the ends — not halfway on a stretched control.
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch inline-flex shrink-0 grow-0 items-center rounded-full border border-transparent shadow-xs outline-none",
        "transition-[background-color,box-shadow,opacity] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)]",
        "focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        /* Locked geometry — prevent flex parents from elongating the track. */
        "data-[size=default]:h-6 data-[size=default]:w-11 data-[size=default]:min-w-11 data-[size=default]:max-w-11",
        "data-[size=sm]:h-5 data-[size=sm]:w-9 data-[size=sm]:min-w-9 data-[size=sm]:max-w-9",
        "data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
        "dark:data-[state=unchecked]:bg-input/80",
        "motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        transition={exitsTween.normal}
        className={cn(
          "pointer-events-none block rounded-full bg-background shadow-sm ring-0",
          "group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-4",
          /* Fixed travel matching locked track (not % of thumb — fails when track stretches). */
          "data-[state=unchecked]:translate-x-0.5",
          "group-data-[size=default]/switch:data-[state=checked]:translate-x-5",
          "group-data-[size=sm]/switch:data-[state=checked]:translate-x-4",
          "dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
