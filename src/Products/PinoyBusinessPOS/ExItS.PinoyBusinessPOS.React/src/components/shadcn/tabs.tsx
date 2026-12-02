import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Tabs as TabsPrimitive } from "@animate-ui/react/primitives/radix-ui"
import { exitsTween } from "@/lib/motion/exits-motion-presets"
import {
  TABS_NAVIGATION_DEFAULT_ALIGNMENT,
  TABS_NAVIGATION_DEFAULT_APPEARANCE,
  TABS_NAVIGATION_DEFAULT_CONTENT_MOTION,
  TABS_NAVIGATION_DEFAULT_HOVER_MOTION,
  TABS_NAVIGATION_DEFAULT_ICON_PLACEMENT,
  TABS_NAVIGATION_DEFAULT_INDICATOR,
  TABS_NAVIGATION_DEFAULT_SELECTION_MOTION,
  type TabsNavigationAlignment,
  type TabsNavigationAppearance,
  type TabsNavigationIconPlacement,
  type TabsNavigationIndicatorPlacement,
} from "@/features/ui-standards/tabs-navigation-global-default"
import type {
  TabsFamilyContentMotion,
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default"
import { ExitsTabOverflow } from "@/components/exits/ExitsTabOverflow"
import "@/components/exits/exits-tabs-navigation.css"

/**
 * Shared Tabs list chrome.
 * Navigation defaults: Underline · Bottom · Start (`tabs-navigation-global-default`).
 * `filled-pill` — locked Soft-neutral Pill exception (`tabs-filled-pill-global-default`).
 */
export type TabsListAppearance =
  | "default"
  | "filled-pill"
  | TabsNavigationAppearance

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
        default: "border border-border bg-transparent text-muted-foreground",
        line: "gap-1 bg-transparent",
      },
      appearance: {
        default: "",
        "filled-pill":
          "exits-tabs-list--filled-pill h-auto min-h-9 w-full gap-0 rounded-full border-0 bg-transparent text-muted-foreground shadow-none",
        underline: "",
        "soft-underline": "",
        "solid-underline": "",
      },
    },
    defaultVariants: {
      variant: "default",
      appearance: "default",
    },
  }
)

function isNavUnderline(
  appearance: TabsListAppearance | null | undefined,
): appearance is TabsNavigationAppearance {
  return (
    appearance === "underline" ||
    appearance === "soft-underline" ||
    appearance === "solid-underline"
  )
}

function TabsList({
  className,
  variant = "default",
  appearance = "default",
  scrollable = false,
  overflowChevrons = true,
  align = TABS_NAVIGATION_DEFAULT_ALIGNMENT,
  indicatorPlacement = TABS_NAVIGATION_DEFAULT_INDICATOR,
  selectionMotion = TABS_NAVIGATION_DEFAULT_SELECTION_MOTION,
  hoverMotion = TABS_NAVIGATION_DEFAULT_HOVER_MOTION,
  transition,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants> & {
    appearance?: TabsListAppearance
    scrollable?: boolean
    /** Auto overflow chevrons when scrollable (default true). */
    overflowChevrons?: boolean
    align?: TabsNavigationAlignment
    indicatorPlacement?: TabsNavigationIndicatorPlacement
    selectionMotion?: TabsFamilySelectionMotion
    hoverMotion?: TabsFamilyHoverMotion
  }) {
  const resolvedAppearance = appearance ?? "default"
  const nav = isNavUnderline(resolvedAppearance)
  const resolvedVariant = nav ? "line" : variant
  const listTransition =
    transition ??
    (resolvedAppearance === "filled-pill" ||
    (nav && selectionMotion === "sliding")
      ? exitsTween.nav
      : undefined)

  const composeRef = React.useCallback(
    (node: HTMLDivElement | null, extra?: React.RefCallback<HTMLElement | null>) => {
      extra?.(node)
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  const listProps = {
    "data-slot": "tabs-list" as const,
    "data-variant": resolvedVariant,
    "data-appearance": resolvedAppearance,
    "data-nav-appearance": nav ? resolvedAppearance : undefined,
    "data-align": align,
    "data-indicator": nav ? indicatorPlacement : undefined,
    "data-selection-motion": selectionMotion,
    "data-hover-motion": hoverMotion,
    transition: listTransition,
    className: cn(
      tabsListVariants({
        variant: resolvedVariant,
        appearance: resolvedAppearance,
      }),
      nav && "exits-tabs-list--nav",
      className
    ),
    ...props,
  }

  if (!scrollable) {
    return (
      <TabsPrimitive.List
        {...listProps}
        ref={(node) => composeRef(node)}
      />
    )
  }

  return (
    <ExitsTabOverflow chevrons={overflowChevrons} activeScroll>
      {({ viewportRef, viewportClassName }) => (
        <div
          data-slot="tabs-scroll-track"
          data-appearance={resolvedAppearance}
          className={cn(
            "exits-tabs-scroll-track w-full min-w-0 max-w-full",
            resolvedAppearance === "filled-pill" &&
              "exits-tabs-list--filled-pill exits-tabs-scroll-track--filled-pill"
          )}
        >
          <TabsPrimitive.List
            {...listProps}
            data-scrollable="true"
            ref={(node) => composeRef(node, viewportRef)}
            className={cn(
              listProps.className,
              viewportClassName,
              "exits-tabs-scroll-viewport relative flex h-full min-h-0 w-full min-w-0 max-w-full flex-1 flex-nowrap items-center justify-start gap-0 overflow-x-auto overflow-y-hidden overscroll-x-contain p-1 text-muted-foreground [touch-action:pan-x] [scroll-snap-type:none]",
              resolvedAppearance === "filled-pill" &&
                "exits-tabs-list--filled-pill-viewport rounded-full",
              nav && "rounded-none bg-transparent p-0"
            )}
          />
        </div>
      )}
    </ExitsTabOverflow>
  )
}

function TabsTrigger({
  className,
  iconPlacement = TABS_NAVIGATION_DEFAULT_ICON_PLACEMENT,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & {
  iconPlacement?: TabsNavigationIconPlacement
}) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-icon-placement={iconPlacement}
      className={cn(
        "relative z-[1] inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[color,background-color,border-color,box-shadow,opacity] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)] group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=default]/tabs-list:group-data-[appearance=default]/tabs-list:data-[state=active]:shadow-sm group-data-[variant=line]/tabs-list:data-[state=active]:shadow-none dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 motion-reduce:transition-none",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "data-[state=active]:bg-background data-[state=active]:text-foreground dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        /* Nav underline family — indicator owned by exits-tabs-navigation.css */
        "group-data-[nav-appearance]/tabs-list:after:!bg-transparent group-data-[nav-appearance]/tabs-list:data-[state=active]:after:!opacity-0 group-data-[nav-appearance]/tabs-list:rounded-none group-data-[nav-appearance]/tabs-list:border-0 group-data-[nav-appearance]/tabs-list:data-[state=active]:border-transparent group-data-[nav-appearance]/tabs-list:data-[state=active]:bg-transparent group-data-[nav-appearance]/tabs-list:dark:data-[state=active]:border-transparent group-data-[nav-appearance]/tabs-list:dark:data-[state=active]:bg-transparent group-data-[nav-appearance]/tabs-list:focus-visible:border-transparent group-data-[nav-appearance]/tabs-list:focus-visible:ring-0 group-data-[nav-appearance]/tabs-list:focus-visible:outline-none",
        "group-data-[appearance=filled-pill]/tabs-list:h-full group-data-[appearance=filled-pill]/tabs-list:min-w-0 group-data-[appearance=filled-pill]/tabs-list:rounded-full group-data-[appearance=filled-pill]/tabs-list:px-1.5 group-data-[appearance=filled-pill]/tabs-list:py-0 group-data-[appearance=filled-pill]/tabs-list:text-[0.8rem] group-data-[appearance=filled-pill]/tabs-list:font-semibold group-data-[appearance=filled-pill]/tabs-list:!shadow-none",
        "group-data-[appearance=filled-pill]/tabs-list:hover:bg-primary/10 group-data-[appearance=filled-pill]/tabs-list:hover:text-primary",
        "group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:border-transparent group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:bg-primary group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:text-primary-foreground group-data-[appearance=filled-pill]/tabs-list:data-[state=active]:!shadow-none",
        "group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:border-transparent group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:bg-primary group-data-[appearance=filled-pill]/tabs-list:dark:data-[state=active]:text-primary-foreground",
        "group-data-[appearance=filled-pill]/tabs-list:after:hidden group-data-[appearance=filled-pill]/tabs-list:focus-visible:border-transparent group-data-[appearance=filled-pill]/tabs-list:focus-visible:ring-2 group-data-[appearance=filled-pill]/tabs-list:focus-visible:ring-ring/45 group-data-[appearance=filled-pill]/tabs-list:focus-visible:outline-none",
        "group-data-[scrollable=true]/tabs-list:!flex-none group-data-[scrollable=true]/tabs-list:!shrink-0 group-data-[scrollable=true]/tabs-list:!grow-0 group-data-[scrollable=true]/tabs-list:!basis-auto group-data-[scrollable=true]/tabs-list:!min-w-max group-data-[scrollable=true]/tabs-list:!h-8 group-data-[scrollable=true]/tabs-list:items-center group-data-[scrollable=true]/tabs-list:!px-3 group-data-[scrollable=true]/tabs-list:!gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  contentMotion = TABS_NAVIGATION_DEFAULT_CONTENT_MOTION,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content> & {
  contentMotion?: TabsFamilyContentMotion
}) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      data-content-motion={contentMotion}
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  TABS_NAVIGATION_DEFAULT_APPEARANCE,
}
