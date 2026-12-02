"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { XIcon } from "lucide-react"
import { Dialog as SheetPrimitive } from "radix-ui"
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

/** Sheet chrome appearance — Floating is opt-in and does not change Standard sheets. */
export type SheetAppearance = "standard" | "floating"

function SheetOverlay({
  className,
  appearance = "standard",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay> & {
  appearance?: SheetAppearance
}) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      data-appearance={appearance}
      className={cn(
        "fixed inset-0 z-50",
        appearance === "floating"
          ? "bg-black/35 backdrop-blur-none"
          : "bg-black/45 backdrop-blur-[1px]",
        "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        "data-[state=open]:duration-[180ms] data-[state=closed]:duration-[120ms]",
        "motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  shape = "auto",
  appearance = "standard",
  style,
  overlayClassName,
  onOverlayClick,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  /** `auto` → semantic --exs-radius-overlay; standard|soft|pill is local Custom. */
  shape?: ExitsShapeProp
  /**
   * `standard` — edge-docked sheet (default, unchanged).
   * `floating` — inset bottom card: 12px margins, 24px radius, max 420px, dim without blur.
   */
  appearance?: SheetAppearance
  /** Optional Sheet overlay classes (e.g. Personal mobile SideNav sharp dim). */
  overlayClassName?: string
  /** Fired when the dimmed overlay is clicked (used by non-modal SideNav). */
  onOverlayClick?: React.MouseEventHandler<HTMLDivElement>
}) {
  const mergedStyle = mergeShapeStyle("overlay", shape, style)
  const shapeAttr = shapeDataAttr(shape)
  const isFloatingBottom = appearance === "floating" && side === "bottom"
  return (
    <SheetPortal>
      <SheetOverlay
        appearance={appearance}
        className={overlayClassName}
        onClick={onOverlayClick}
      />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        data-appearance={appearance}
        data-exs-shape={shapeAttr}
        style={mergedStyle}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-background shadow-[var(--exs-elev-2,var(--exits-shadcn-elev-2,0_10px_28px_rgb(15_23_42/0.12)))]",
          "transition ease-[cubic-bezier(0.215,0.61,0.355,1)]",
          "data-[state=closed]:animate-out data-[state=open]:animate-in",
          "data-[state=closed]:duration-[180ms] data-[state=open]:duration-[280ms]",
          "motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none motion-reduce:transition-none",
          side === "right" &&
            "inset-y-0 right-0 h-full w-3/4 border-l border-border data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm",
          side === "left" &&
            "inset-y-0 left-0 h-full w-3/4 border-r border-border data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
          side === "top" &&
            "inset-x-0 top-0 h-auto border-b border-border data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
          side === "bottom" &&
            !isFloatingBottom &&
            "inset-x-0 bottom-0 h-auto border-t border-border data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
          isFloatingBottom &&
            cn(
              "left-1/2 w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2",
              "bottom-[max(12px,env(safe-area-inset-bottom,0px))]",
              "h-auto rounded-[24px] border border-border",
              "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
            ),
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            className={cn(
              "absolute top-3.5 right-3.5 inline-flex size-8 items-center justify-center rounded-md",
              "text-muted-foreground opacity-80 transition-[opacity,background-color,color] duration-[120ms]",
              "hover:bg-muted hover:text-foreground hover:opacity-100",
              "focus-visible:ring-2 focus-visible:ring-ring/45 focus-visible:outline-hidden",
              "disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              "motion-reduce:transition-none"
            )}
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-5 pe-12 text-left", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 border-t border-border/70 p-5", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-base font-semibold tracking-tight text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
