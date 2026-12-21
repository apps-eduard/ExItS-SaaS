import * as React from "react"
import { cn } from "@/lib/utils"
import { Tooltip as TooltipPrimitive } from "@animate-ui/react/primitives/radix-ui"
import {
  exitsMenuExitTransition,
  exitsMenuTransition,
} from "@/lib/motion/exits-motion-presets"

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function Tooltip({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  transition = exitsMenuTransition,
  exitTransition = exitsMenuExitTransition,
  showArrow = true,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & {
  /** Directional caret — on by default (locked ExitsTooltip solid recipe). */
  showArrow?: boolean;
}) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        transition={transition}
        exitTransition={exitTransition}
        className={cn(
          /* Motion via Animate UI — no competing CSS entrance utilities.
             Solid Preferences recipe: foreground fill / background text. */
          "z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-[8px] border-0 bg-foreground px-2.5 py-1.5 text-[0.75rem] font-medium text-balance text-background shadow-[0_4px_14px_color-mix(in_srgb,#0f172a_22%,transparent)]",
          className
        )}
        {...props}
      >
        {children}
        {showArrow ? (
          <TooltipPrimitive.Arrow
            data-slot="tooltip-arrow"
            className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] border-0 bg-foreground fill-foreground"
          />
        ) : null}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
