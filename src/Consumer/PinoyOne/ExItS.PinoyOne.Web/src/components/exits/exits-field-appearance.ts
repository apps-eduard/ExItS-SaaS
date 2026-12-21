import { cn } from "@/lib/utils";

/**
 * Shared closed-field surface for Input · Select · Combobox · Multi · Date/Time · Textarea.
 * Size ladder: sm 36 · default/md 40 · lg 48. Type 14px. Inline padding 12px (ps/pe-3 / px-3).
 *
 * Surface (LOCKED): opaque solid — light white / dark `--exs-field-surface` (card).
 * Elevation: none. Shape: Auto via `--exs-radius-field` (Preferences Soft/Pill).
 */
export const EXITS_FIELD_SURFACE_CLASS = [
  "rounded-md border border-input bg-[var(--exs-field-surface,var(--exs-card,#ffffff))] shadow-none outline-none",
  "text-sm font-normal",
  "transition-[color,box-shadow,border-color,background-color,transform] duration-[180ms] ease-[cubic-bezier(0.215,0.61,0.355,1)]",
  "hover:border-ring/40",
  "focus-visible:border-input focus-visible:ring-2 focus-visible:ring-ring/45",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 dark:aria-invalid:ring-destructive/35",
  "placeholder:text-muted-foreground",
  "read-only:cursor-default read-only:opacity-100",
  "motion-reduce:transition-none",
].join(" ");

/** Press feedback for button-like field triggers (Select / Combobox / Date). */
export const EXITS_FIELD_TRIGGER_PRESS_CLASS = [
  "active:scale-[0.98]",
  "motion-reduce:active:scale-100",
].join(" ");

/** Single-line height tokens via data-size. */
export const EXITS_FIELD_SINGLE_LINE_SIZE_CLASS =
  "data-[size=sm]:h-9 data-[size=default]:h-10 data-[size=md]:h-10 data-[size=lg]:h-12 data-[size=lg]:text-base";

export type ExitsFieldSize = "sm" | "default" | "md" | "lg";

export function normalizeExitsFieldSize(
  size: ExitsFieldSize | undefined,
): Exclude<ExitsFieldSize, "md"> {
  if (size === "sm" || size === "lg") return size;
  return "default";
}

export function exitsFieldSurfaceClassName(options?: {
  className?: string;
}): string {
  return cn(EXITS_FIELD_SURFACE_CLASS, options?.className);
}

/** Locked validation error message — 12px · semantic danger. */
export const EXITS_FIELD_ERROR_CLASS =
  "exits-field-error text-[length:var(--exs-field-error-font-size,0.75rem)] leading-snug text-destructive";
