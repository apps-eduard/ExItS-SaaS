"use client"

import * as React from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { Select as SelectPrimitive } from "@animate-ui/react/primitives/radix-ui"
import { useExitsFloatingOverlayNesting } from "@/components/exits/exits-overlay-nesting"
import { EXITS_SELECT_ITEM_HIGHLIGHT_CLASS } from "@/components/exits/ExitsDropdownHoverGlide"
import {
  exitsFieldTriggerClassName,
  normalizeExitsFieldTriggerSize,
} from "@/components/exits/exits-field-trigger"
import { DROPDOWN_PANEL_SIDE_OFFSET_PX } from "@/features/ui-standards/dropdown-panel-global-default"
import {
  exitsMenuExitTransition,
  exitsMenuTransition,
  exitsTween,
} from "@/lib/motion/exits-motion-presets"
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion"
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance"

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  shape = "auto",
  style,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default" | "md" | "lg"
  /** Auto inherits Preferences Field radius; Soft/Pill are Custom overrides. */
  shape?: ExitsShapeProp
}) {
  const resolvedSize = normalizeExitsFieldTriggerSize(size)
  const mergedStyle = mergeShapeStyle("field", shape, style)
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-exits-field-trigger=""
      data-size={resolvedSize}
      data-exs-shape={shapeDataAttr(shape)}
      style={mergedStyle}
      className={cn(
        exitsFieldTriggerClassName(),
        "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
        "[&[data-state=open]>svg]:rotate-180 [&[data-state=open]_[data-slot=select-chevron]]:rotate-180",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon
          data-slot="select-chevron"
          className="size-[1.125rem] shrink-0 opacity-50 transition-transform duration-[120ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] motion-reduce:transition-none"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "popper",
  align = "start",
  sideOffset = DROPDOWN_PANEL_SIDE_OFFSET_PX,
  transition = exitsMenuTransition,
  exitTransition = exitsMenuExitTransition,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const nesting = useExitsFloatingOverlayNesting()
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        transition={transition}
        exitTransition={exitTransition}
        className={cn(
          "exits-select-content relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin)",
          "overflow-x-hidden overflow-y-auto border border-border bg-popover text-popover-foreground",
          "rounded-[var(--exs-radius-menu,0.75rem)]",
          "shadow-[var(--exs-elev-2,var(--exits-shadcn-elev-2,0_8px_24px_rgb(15_23_42/0.08)))]",
          "bg-[var(--exs-field-surface,var(--exs-popover,var(--popover)))]",
          nesting.contentClass,
          className
        )}
        position={position}
        align={align}
        sideOffset={sideOffset}
        {...nesting.nestedProps}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-1.5",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  const reduceMotion = useExitsReducedMotion()

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "group/select-item relative z-[1] flex h-[36px] min-h-[36px] w-full cursor-default items-center gap-2 rounded-[var(--exs-radius-option,0.5rem)] py-0 pr-8 pl-2.5 text-sm text-foreground outline-hidden select-none",
        EXITS_SELECT_ITEM_HIGHLIGHT_CLASS,
        "data-[state=checked]:font-medium",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "[&_svg:not([class*='text-'])]:text-muted-foreground",
        "*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span
        data-slot="select-item-indicator"
        className="absolute right-2 flex size-3.5 items-center justify-center text-primary"
      >
        <SelectPrimitive.ItemIndicator>
          <motion.span
            initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={exitsTween.fast}
            className="inline-flex text-primary"
          >
            <CheckIcon className="size-4 text-primary" />
          </motion.span>
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText asChild>
        <span className="text-foreground">{children}</span>
      </SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
