/**
 * Locked Expandable Search global default — To-do sticky search recipe.
 * Command: `ext expandable-search shared-layout morph auto`
 *
 * Collapsed: icon + label, content-sized (Auto Field radius).
 * Expanded: icon + input + clear X, fills host (`expandedWidth`, default 100%).
 * Opens on click or focus; Motion shared-layout morph 240ms / 200ms.
 * Shape Soft/Pill only when the user explicitly asks for a Custom override.
 */
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";

export const EXPANDABLE_SEARCH_GLOBAL_DEFAULT_COMMAND =
  "ext expandable-search shared-layout morph auto" as const;

/** Auto inherits Preferences Field radius (`--exs-radius-field`). */
export const EXPANDABLE_SEARCH_GLOBAL_SHAPE = "auto" as const;

export const EXPANDABLE_SEARCH_GLOBAL_HEIGHT_PX = 40 as const;
export const EXPANDABLE_SEARCH_GLOBAL_FONT_SIZE = "0.875rem" as const; // 14px
export const EXPANDABLE_SEARCH_GLOBAL_ICON_SIZE = "1.125rem" as const; // 18px

/** Collapsed width follows content (icon + label) — fit-content, not stretched. */
export const EXPANDABLE_SEARCH_GLOBAL_COLLAPSED_WIDTH = "fit-content" as const;
/** Expanded fills the host flex / column slot. */
export const EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH = "100%" as const;

export const EXPANDABLE_SEARCH_GLOBAL_EXPAND_MS =
  EXITS_MOTION_MS.expandableSearchExpand;
export const EXPANDABLE_SEARCH_GLOBAL_COLLAPSE_MS =
  EXITS_MOTION_MS.expandableSearchCollapse;

/** Expand when the collapsed trigger receives click or focus. */
export const EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS = true as const;

/**
 * Focus chrome — Signature Accent Edge (4px leading + dual runners).
 * Owned by the surface shell; no outer ring (avoids Motion/overflow clip).
 */
export const EXPANDABLE_SEARCH_GLOBAL_FOCUS_MOTION = "signature-accent-edge" as const;
export const EXPANDABLE_SEARCH_GLOBAL_FOCUS_ACCENT_PX = 4 as const;
