"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@animate-ui/react/primitives/radix-ui";
import { useExitsFloatingOverlayNesting } from "@/components/exits/exits-overlay-nesting";
import {
  exitsMenuExitTransition,
  exitsMenuTransition,
} from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  collisionPadding = 12,
  transition = exitsMenuTransition,
  exitTransition = exitsMenuExitTransition,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const nesting = useExitsFloatingOverlayNesting();
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        transition={transition}
        exitTransition={exitTransition}
        className={cn(
          "exits-popover z-50 w-auto origin-(--radix-popover-content-transform-origin)",
          "border border-border bg-popover text-popover-foreground outline-none",
          "rounded-[var(--exs-radius-menu,0.75rem)]",
          "shadow-[0_0_0_1px_var(--border),var(--exs-elev-2,var(--exits-shadcn-elev-2,0_8px_24px_rgb(15_23_42/0.08)))]",
          "p-3",
          nesting.contentClass,
          className,
        )}
        {...nesting.nestedProps}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
