/**
 * ExItS 2030 — Shared Picker Foundation (LOCKED).
 *
 * Permanent selection + inheritance lock for Date / Time / Range / DateTime.
 * Appearance and behavior live in `components/exits/date/` — edit once; all
 * consumers and Design Studio Pickers inherit automatically.
 *
 * Command: `ext picker foundation global-default`
 *
 * Cursor enforcement: `.cursor/rules/exits-shadcn-shared-ui.mdc` RULE 13.
 * Live authority: Design Studio → Pickers (`StudioPickersSection`).
 * Dependency map: `docs/design/exits-2030-shared-ui-dependency-map.md`.
 */

/** Locked command for docs / Studio. */
export const PICKER_FOUNDATION_DEFAULT_COMMAND =
  "ext picker foundation global-default" as const;

/** Shared module root — single source of truth. */
export const PICKER_FOUNDATION_MODULE = "components/exits/date" as const;

/** Barrel export path for feature consumers. */
export const PICKER_FOUNDATION_BARREL =
  "@/components/exits/date" as const;

/** Close / surface chrome CSS + tokens (`--exits-picker-close-*`). */
export const PICKER_FOUNDATION_STYLES =
  "components/exits/date/exits-date-field.css" as const;

/** Shared Close control. */
export const PICKER_FOUNDATION_CLOSE =
  "components/exits/date/ExitsPickerCloseButton.tsx" as const;

/**
 * Field-purpose → shared picker (LOCKED).
 * Never invent a parallel calendar, wheel, or native browser picker.
 */
export const PICKER_FOUNDATION_BY_PURPOSE = {
  /** Birth date, due date, transaction date */
  date: "ExitsDatePicker",
  /** Appointment time, reminder time */
  time: "ExitsTimePicker",
  /** Report period, transaction period */
  "date-range": "ExitsDateRangePicker",
  /** Scheduled date and time */
  datetime: "ExitsDateTimePicker",
} as const;

export type PickerFoundationPurpose =
  keyof typeof PICKER_FOUNDATION_BY_PURPOSE;

/** Composition primitives — no forks. */
export const PICKER_FOUNDATION_PRIMITIVES = {
  calendar: "ExitsCalendar",
  timeWheel: "ExitsTimeWheel",
  close: "ExitsPickerCloseButton",
} as const;

/** Desktop popover widths (px) — mobile uses Floating Bottom Sheet. */
export const PICKER_FOUNDATION_DESKTOP_WIDTH_PX = {
  date: 336,
  time: 300,
  "date-range": 360,
  datetime: 360,
} as const;

/** Presentation defaults (LOCKED). */
export const PICKER_FOUNDATION_SURFACE = {
  /** Auto: Floating Bottom Sheet ≤767 · compact popover ≥768 */
  default: "auto",
  mobile: "floating",
  desktopPopover: "popover",
  /** Explicit overrides remain available */
  overrides: ["floating", "sheet", "dialog", "popover"] as const,
} as const;

/**
 * Nested overlay stacking (LOCKED — automatic).
 * Host overlays (Form Sheet / BottomSheet / ExitsModal) are z-70.
 * When a picker mounts under an overlay host, elevate portal backdrop/content
 * so the child appears above the parent and stays interactive.
 * Detection: `ExitsOverlayHostProvider` + `usePickerOverlayNesting("auto")`.
 * Select / Dropdown Menu / Popover use the same host via `useExitsFloatingOverlayNesting`.
 * Pages must NOT pass manual z-index / portal targets / nestedInOverlay.
 */
export const PICKER_FOUNDATION_HOST_OVERLAY_Z = 70 as const;
export const PICKER_FOUNDATION_NESTED_BACKDROP_Z = 80 as const;
export const PICKER_FOUNDATION_NESTED_CONTENT_Z = 85 as const;
export const PICKER_FOUNDATION_NESTED_OVERLAY_MODE = "auto" as const;
export const PICKER_FOUNDATION_NESTED_OVERLAY_BACKDROP_CLASS = "!z-[80]" as const;
export const PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS = "!z-[85]" as const;

/** Floating Bottom Sheet chrome (Sheet `appearance="floating"`). */
export const PICKER_FOUNDATION_FLOATING_SHEET = {
  marginPx: 12,
  radiusPx: 24,
  maxWidthPx: 420,
  overlayBlur: false,
} as const;

/** Desktop Close inset inside padded panel (portal-safe CSS tokens). */
export const PICKER_FOUNDATION_CLOSE_DESKTOP_INSET_PX = 12 as const;
export const PICKER_FOUNDATION_CLOSE_SIZE_PX = 32 as const;
export const PICKER_FOUNDATION_CLOSE_ICON_PX = 16 as const;

/** Calendar navigation grids (LOCKED). */
export const PICKER_FOUNDATION_MONTH_GRID = "3×4" as const;
export const PICKER_FOUNDATION_YEAR_GRID = "4×4" as const;

/** Time wheel compact group max width. */
export const PICKER_FOUNDATION_TIME_WHEEL_MAX_PX = 220 as const;

/** Trigger / footer control height — Unified Field + Button Foundation MD. */
export const PICKER_FOUNDATION_CONTROL_HEIGHT_PX = 40 as const;

/** Global inheritance checklist (do not re-specify per page). */
export const PICKER_FOUNDATION_INHERITS = [
  "Unified Field Foundation (40px · typography · appearance)",
  "Global Soft|Pill shape (Appearance)",
  "Field focusMotion=auto → Signature Accent Edge",
  "Required / validation standards",
  "Dynamic primary palette",
  "Button Action Presets (Clear / Today|Now / Set|Apply)",
] as const;

/** Shared behavior checklist. */
export const PICKER_FOUNDATION_BEHAVIOR = [
  "Provisional draft until confirm (Set / Apply)",
  "Dismiss (Close / Escape / swipe / backdrop) discards unconfirmed changes",
  "Equal-width footer actions · Soft/Pill · 40px",
  "Consistent selected / empty headers + surface Close",
  "DateTime: Animate UI filled-pill Date|Time tabs",
  "Localization · min/max constraints · a11y · reduced motion",
] as const;

/** Resolve the locked component name for a field purpose. */
export function resolvePickerFoundationComponent(
  purpose: PickerFoundationPurpose,
): (typeof PICKER_FOUNDATION_BY_PURPOSE)[PickerFoundationPurpose] {
  return PICKER_FOUNDATION_BY_PURPOSE[purpose];
}
