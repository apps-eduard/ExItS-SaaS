import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Tabs as TabsPrimitive } from "@animate-ui/react/primitives/radix-ui"
import { exitsTween } from "@/lib/motion/exits-motion-presets"

/** Shared Tabs list chrome. `filled-pill` uses Animate UI’s sliding indicator + global primary. */
export type TabsListAppearance = "default" | "filled-pill"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        // Transparent shell — muted fill + muted label fails WCAG AA contrast.
        default: "border border-border bg-transparent text-muted-foreground",
        line: "gap-1 bg-transparent",
      },
      appearance: {
        default: "",
        /**
         * Equal-width pill track. Selected fill is painted by Animate UI’s
         * [data-slot=tabs-indicator] (copies active trigger primary classes).
         * Do not also Motion-animate the same indicator.
         */
        "filled-pill":
          "exits-tabs-list--filled-pill h-auto min-h-9 w-full gap-0 rounded-full text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
      appearance: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  appearance = "default",
  transition,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & {
    appearance?: TabsListAppearance
  }) {
  const resolvedAppearance = appearance ?? "default"
  const listTransition =
    transition ??
    (resolvedAppearance === "filled-pill" ? exitsTween.nav : undefined)

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-appearance={resolvedAppearance}
      transition={listTransition}
      className={cn(
        tabsListVariants({ variant, appearance: resolvedAppearance }),
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative z-[1] inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[color,background-color,border-color,box-shadow,opacity] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=default]/tabs-list:group-data-[appearance=default]/tabs-list:data-[state=active]:shadow-sm group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 motion-reduce:transition-none",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "data-[state=active]:bg-background data-[state=active]:text-foreground dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        /* filled-pill: primary fill lives on Animate UI indicator; keep trigger clean (no shadow/ring) */
        "group-data-[appearance=filled-pill]/tabs-list:h-full group-data-[appearance=filled-pill]/tabs-list:min-w-0 group-data-[appearance=filled-pill]/tabs-list:rounded-full group-data-[appearance=filled-pill]/tabs-list:px-1.5 group-data-[appearance=filled-pill]/tabs-list:py-0 group-data-[appearance=filled-pill]/tabs-list:text-[0.8rem] group-data-[appearance=filled-pill]/tabs-list:font-semibold group-data-[appearance=filled-pill]/tabs-list:!shadow-none",
        "group-data-[appearance=filled-pill]/tabs-list:hover:bg-primary/10 group-data-[appearance=filled-pill]/tabs-list:hover:text-primary",
        "group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:border-transparent group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:bg-primary group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:text-primary-foreground group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:!shadow-none",
        "group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:border-transparent group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:bg-primary group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:text-primary-foreground",
        "group-data-[appearance=filled-pill]/tabs-list:after:hidden group-data-[appearance=filled-pill]/tabs-list:focus-visible:border-transparent group-data-[appearance=filled-pill]/tabs-list:focus-visible:ring-2 group-data-[appearance=filled-pill]/tabs-list:focus-visible:ring-ring/45 group-data-[appearance=filled-pill]/tabs-list:focus-visible:outline-none",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
