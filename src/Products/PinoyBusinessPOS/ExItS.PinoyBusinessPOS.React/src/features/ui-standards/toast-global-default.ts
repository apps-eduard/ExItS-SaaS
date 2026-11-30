/**
 * Locked ExItS Toast — Animate UI Base UI Toast foundation.
 * Command: `ext toast animate-ui semantic global-default`
 *
 * Primitive: `@animate-ui/react/primitives/base-ui/toast`
 * Product API: `useExitsToast` / `ToastProvider` (single centralized host).
 */
export const TOAST_GLOBAL_DEFAULT_COMMAND =
  "ext toast animate-ui semantic global-default" as const;

export const TOAST_GLOBAL_OWNER = "ToastProvider" as const;

export const TOAST_GLOBAL_PRIMITIVE =
  "@animate-ui/react/primitives/base-ui/toast" as const;

/** Structural card radius — 12px. */
export const TOAST_GLOBAL_RADIUS = "0.75rem" as const;

/** Title: 14px / 600. */
export const TOAST_GLOBAL_TITLE_SIZE = "0.875rem" as const;
export const TOAST_GLOBAL_TITLE_WEIGHT = 600 as const;

/** Description: 12px. */
export const TOAST_GLOBAL_DESCRIPTION_SIZE = "0.75rem" as const;

/** Remaining-time indicator — 2px, flush bottom, semantic color. */
export const TOAST_GLOBAL_PROGRESS_HEIGHT = "2px" as const;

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
