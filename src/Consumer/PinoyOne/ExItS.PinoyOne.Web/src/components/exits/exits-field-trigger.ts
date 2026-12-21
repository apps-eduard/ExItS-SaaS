import { cn } from "@/lib/utils";
import {
  EXITS_FIELD_SINGLE_LINE_SIZE_CLASS,
  EXITS_FIELD_SURFACE_CLASS,
  EXITS_FIELD_TRIGGER_PRESS_CLASS,
  normalizeExitsFieldSize,
  type ExitsFieldSize,
} from "@/components/exits/exits-field-appearance";

/**
 * Shared closed-field chrome for Select · Searchable Select · Multi · Combobox.
 * Search / Multi are functional variants — they must not change these dimensions.
 *
 * Default: 40px · 14px · 12px padding · Field shape Auto · opaque solid · no elevation.
 */
export const EXITS_FIELD_TRIGGER_BASE_CLASS = [
  "flex w-full items-center justify-between gap-2 px-3 py-2 whitespace-nowrap",
  EXITS_FIELD_SURFACE_CLASS,
  EXITS_FIELD_TRIGGER_PRESS_CLASS,
  EXITS_FIELD_SINGLE_LINE_SIZE_CLASS,
  "data-[placeholder]:text-muted-foreground",
  /* MD icon 18px · gap 8px (gap-2) — field-appearance lock */
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem] [&_svg:not([class*='text-'])]:text-muted-foreground",
].join(" ");

export type ExitsFieldTriggerSize = ExitsFieldSize;

export function exitsFieldTriggerClassName(options?: {
  size?: ExitsFieldTriggerSize;
  className?: string;
}): string {
  return cn(EXITS_FIELD_TRIGGER_BASE_CLASS, options?.className);
}

/** Normalize size tokens; `md` maps to default (40px). */
export function normalizeExitsFieldTriggerSize(
  size: ExitsFieldTriggerSize | undefined,
): ReturnType<typeof normalizeExitsFieldSize> {
  return normalizeExitsFieldSize(size);
}
