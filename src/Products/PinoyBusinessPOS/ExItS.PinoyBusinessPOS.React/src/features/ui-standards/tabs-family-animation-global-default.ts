/**
 * ExItS 2030 — Tabs family independent animation settings (LOCKED).
 * Shared by Tabs · Segmented Control · Filter Tabs.
 * Command: `ext tabs-family animation selection-hover-content global-default`
 *
 * One animation owner per layer — never Animate UI + Motion on the same indicator.
 * Touch: hover effects off. Reduced motion → duration 0.
 */

import { exitsTween } from "@/lib/motion/exits-motion-presets";

export const TABS_FAMILY_ANIMATION_GLOBAL_DEFAULT_COMMAND =
  "ext tabs-family animation selection-hover-content global-default" as const;

export const TABS_FAMILY_SELECTION_MOTIONS = [
  "sliding",
  "pill-fill",
  "fade",
  "none",
] as const;

export type TabsFamilySelectionMotion =
  (typeof TABS_FAMILY_SELECTION_MOTIONS)[number];

export const TABS_FAMILY_HOVER_MOTIONS = [
  "hover-glide",
  "soft-fade",
  "rising-fill",
  "none",
] as const;

export type TabsFamilyHoverMotion = (typeof TABS_FAMILY_HOVER_MOTIONS)[number];

export const TABS_FAMILY_CONTENT_MOTIONS = [
  "fade",
  "directional-slide",
  "scale-fade",
  "none",
] as const;

export type TabsFamilyContentMotion =
  (typeof TABS_FAMILY_CONTENT_MOTIONS)[number];

/** Defaults — Selection Sliding 220ms · Hover Glide 160ms · Content Fade 180ms. */
export const TABS_FAMILY_SELECTION_MOTION_DEFAULT: TabsFamilySelectionMotion =
  "sliding";
export const TABS_FAMILY_HOVER_MOTION_DEFAULT: TabsFamilyHoverMotion =
  "hover-glide";
export const TABS_FAMILY_CONTENT_MOTION_DEFAULT: TabsFamilyContentMotion =
  "fade";

/** Filter Tabs use record reflow instead of whole-panel content transitions. */
export const TABS_FAMILY_FILTER_CONTENT_MOTION_DEFAULT: TabsFamilyContentMotion =
  "none";

export const TABS_FAMILY_SELECTION_MS = {
  sliding: 220,
  "pill-fill": 220,
  fade: 180,
  none: 0,
} as const;

export const TABS_FAMILY_HOVER_MS = {
  "hover-glide": 160,
  "soft-fade": 140,
  "rising-fill": 180,
  none: 0,
} as const;

export const TABS_FAMILY_CONTENT_MS = {
  fade: 180,
  "directional-slide": 240,
  "scale-fade": 200,
  none: 0,
} as const;

export const TABS_FAMILY_SCALE_FADE_FROM = 0.98 as const;

/** Motion tween for sliding selection (matches nav pill). */
export const tabsFamilySelectionTween = exitsTween.nav;

export const tabsFamilyHoverTween = {
  duration: TABS_FAMILY_HOVER_MS["hover-glide"] / 1000,
  ease: exitsTween.nav.ease,
} as const;

export const tabsFamilyContentTween = exitsTween.normal;
