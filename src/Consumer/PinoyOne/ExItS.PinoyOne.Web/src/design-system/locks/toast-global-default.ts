/**
 * Locked ExItS Toast — Animate UI Base UI Toast foundation.
 * Command: `ext toast animate-ui semantic global-default`
 *
 * Primitive: `@animate-ui/react/primitives/base-ui/toast`
 * Product API: `useExitsToast` / `ToastProvider` (single centralized host).
 *
 * Compact row: Icon → Message → Undo (outline) → Close (Close omitted when Undo).
 * Soft semantic card fills; no left accent border.
 * Remaining time: bottom Gradient Fuse (React Bits–inspired), synced to timeout.
 */
export const TOAST_GLOBAL_DEFAULT_COMMAND =
  "ext toast animate-ui semantic global-default" as const;

export const TOAST_GLOBAL_OWNER = "ToastProvider" as const;

export const TOAST_GLOBAL_PRIMITIVE =
  "@animate-ui/react/primitives/base-ui/toast" as const;

/** Structural card radius — 12px. */
export const TOAST_GLOBAL_RADIUS = "0.75rem" as const;

/** Icon container — 32px. */
export const TOAST_GLOBAL_ICON_SIZE = "2rem" as const;

/** Title: 14px / 600. */
export const TOAST_GLOBAL_TITLE_SIZE = "0.875rem" as const;
export const TOAST_GLOBAL_TITLE_WEIGHT = 600 as const;

/** Description: 12px. */
export const TOAST_GLOBAL_DESCRIPTION_SIZE = "0.75rem" as const;

/** Remaining-time fuse thickness — 2px, flush bottom. */
export const TOAST_GLOBAL_PROGRESS_HEIGHT = "2px" as const;
export const TOAST_GLOBAL_FUSE_THICKNESS_PX = 2 as const;
export const TOAST_GLOBAL_FUSE_THICKNESS_MIN_PX = 1 as const;
export const TOAST_GLOBAL_FUSE_THICKNESS_MAX_PX = 4 as const;

/**
 * Progress appearance — production default Gradient Fuse (no solid track).
 * Studio may preview `solid` / `none` without writing production Preferences.
 */
export const TOAST_GLOBAL_PROGRESS_APPEARANCES = [
  "gradient-fuse",
  "solid",
  "none",
] as const;
export type ToastProgressAppearance =
  (typeof TOAST_GLOBAL_PROGRESS_APPEARANCES)[number];
export const TOAST_GLOBAL_PROGRESS_APPEARANCE: ToastProgressAppearance =
  "gradient-fuse";

/** Fuse glow intensity 0–1 (subtle default). Maps to CSS blur via helper. */
export const TOAST_GLOBAL_FUSE_GLOW_INTENSITY = 0.45 as const;
export const TOAST_GLOBAL_FUSE_GLOW_BLUR_MAX_PX = 8 as const;

export function toastFuseGlowBlurPx(intensity: number): number {
  const clamped = Math.min(1, Math.max(0, intensity));
  return Math.round(clamped * TOAST_GLOBAL_FUSE_GLOW_BLUR_MAX_PX * 10) / 10;
}

export function toastFuseThicknessPx(px: number): number {
  return Math.min(
    TOAST_GLOBAL_FUSE_THICKNESS_MAX_PX,
    Math.max(TOAST_GLOBAL_FUSE_THICKNESS_MIN_PX, Math.round(px)),
  );
}

/** Compact horizontal chrome (no stacked Undo under title). */
export const TOAST_GLOBAL_LAYOUT = "icon-message-action-close" as const;

/** Left accent rail — removed in compact lock. */
export const TOAST_GLOBAL_ACCENT_BORDER = false as const;

/** Undo / action — compact semantic outline (not text link). */
export const TOAST_GLOBAL_ACTION_APPEARANCE = "outline" as const;

/**
 * Callback Undo / in-place action: hide Close, disable swipe-to-dismiss,
 * single-fire Undo. Link-only actions keep Close + swipe.
 */
export const TOAST_GLOBAL_UNDO_HIDES_CLOSE = true as const;
export const TOAST_GLOBAL_UNDO_DISABLES_SWIPE = true as const;

/** Light · Success soft surfaces (approved). */
export const TOAST_GLOBAL_SUCCESS_BG = "#E8F3E9" as const;
export const TOAST_GLOBAL_SUCCESS_ICON_BG = "#D5E9D9" as const;
export const TOAST_GLOBAL_SUCCESS_FG = "#21843A" as const;

/** Light · Error soft surfaces (balanced with success). */
export const TOAST_GLOBAL_ERROR_BG = "#F8E8E8" as const;
export const TOAST_GLOBAL_ERROR_ICON_BG = "#EDD5D5" as const;
export const TOAST_GLOBAL_ERROR_FG = "#C62828" as const;

/** Light · Warning soft surfaces (balanced with success). */
export const TOAST_GLOBAL_WARNING_BG = "#FFF0E9" as const;
export const TOAST_GLOBAL_WARNING_ICON_BG = "#FFDDD0" as const;
export const TOAST_GLOBAL_WARNING_FG = "#D84315" as const;

/** Light · Info soft surfaces (balanced with success). */
export const TOAST_GLOBAL_INFO_BG = "#E8F1F9" as const;
export const TOAST_GLOBAL_INFO_ICON_BG = "#D5E5F3" as const;
export const TOAST_GLOBAL_INFO_FG = "#1A6FB5" as const;

/** Dark · Success soft surfaces. */
export const TOAST_GLOBAL_SUCCESS_BG_DARK = "#1C2B20" as const;
export const TOAST_GLOBAL_SUCCESS_ICON_BG_DARK = "#274032" as const;
export const TOAST_GLOBAL_SUCCESS_FG_DARK = "#6BCB7E" as const;

/** Dark · Error soft surfaces. */
export const TOAST_GLOBAL_ERROR_BG_DARK = "#2C1C1C" as const;
export const TOAST_GLOBAL_ERROR_ICON_BG_DARK = "#3F2727" as const;
export const TOAST_GLOBAL_ERROR_FG_DARK = "#F07171" as const;

/** Dark · Warning soft surfaces. */
export const TOAST_GLOBAL_WARNING_BG_DARK = "#2C211A" as const;
export const TOAST_GLOBAL_WARNING_ICON_BG_DARK = "#3F3026" as const;
export const TOAST_GLOBAL_WARNING_FG_DARK = "#FF8A65" as const;

/** Dark · Info soft surfaces. */
export const TOAST_GLOBAL_INFO_BG_DARK = "#1A2430" as const;
export const TOAST_GLOBAL_INFO_ICON_BG_DARK = "#273649" as const;
export const TOAST_GLOBAL_INFO_FG_DARK = "#64B5F6" as const;

/** Success / info / warning (no action) auto-dismiss. */
export const TOAST_GLOBAL_SUCCESS_MS = 4000 as const;

/** Error auto-dismiss. */
export const TOAST_GLOBAL_ERROR_MS = 6000 as const;

/** Undo / callback-action window. */
export const TOAST_GLOBAL_UNDO_MS = 5000 as const;

/** Warning + action (e.g. warehouse) auto-dismiss. */
export const TOAST_GLOBAL_WARNING_ACTION_MS = 10000 as const;

/** Visible stack limit before oldest are marked limited. */
export const TOAST_GLOBAL_LIMIT = 5 as const;

/** Mobile: gap above expanded floating Bottom Navigation. */
export const TOAST_GLOBAL_MOBILE_DOCK_GAP_PX = 12 as const;

/** Desktop / mobile placement (CSS breakpoints). */
export const TOAST_GLOBAL_MOBILE_PLACEMENT = "bottom-center" as const;
export const TOAST_GLOBAL_DESKTOP_PLACEMENT = "bottom-right" as const;

/**
 * Viewport stacking above nested Form Sheet / picker portals (backdrop 80 · content 85).
 */
export const TOAST_GLOBAL_VIEWPORT_Z_INDEX = 95 as const;

/** Suppress identical title+description+tone repeats within this window. */
export const TOAST_GLOBAL_DEDUPE_MS = 2500 as const;
