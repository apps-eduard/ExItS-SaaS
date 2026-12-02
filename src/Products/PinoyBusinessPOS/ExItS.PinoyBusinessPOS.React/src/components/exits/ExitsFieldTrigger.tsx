"use client";

import * as React from "react";
import {
  exitsFieldTriggerClassName,
  normalizeExitsFieldTriggerSize,
  type ExitsFieldTriggerSize,
} from "@/components/exits/exits-field-trigger";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";

export type ExitsFieldTriggerProps = Omit<
  React.ComponentProps<"button">,
  "type"
> & {
  size?: ExitsFieldTriggerSize;
  /** Auto (default) inherits Preferences Field radius; Soft/Pill are Custom. */
  shape?: ExitsShapeProp;
  type?: "button" | "submit" | "reset";
};

/**
 * Shared select-family closed trigger — same chrome as SelectTrigger.
 * Use under PopoverTrigger / DropdownMenuTrigger asChild.
 */
export const ExitsFieldTrigger = React.forwardRef<
  HTMLButtonElement,
  ExitsFieldTriggerProps
>(function ExitsFieldTrigger(
  { className, size = "default", shape = "auto", type = "button", style, ...props },
  ref,
) {
  const resolvedSize = normalizeExitsFieldTriggerSize(size);
  const mergedStyle = mergeShapeStyle("field", shape, style);
  return (
    <button
      ref={ref}
      type={type}
      data-exits-field-trigger=""
      data-size={resolvedSize}
      data-exs-shape={shapeDataAttr(shape)}
      style={mergedStyle}
      className={exitsFieldTriggerClassName({ className })}
      {...props}
    />
  );
});
