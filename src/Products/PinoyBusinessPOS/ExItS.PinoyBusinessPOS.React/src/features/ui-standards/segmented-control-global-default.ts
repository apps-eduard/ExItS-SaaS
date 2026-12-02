/**
 * ExItS 2030 — Segmented Control (LOCKED).
 * Purpose: related views or modes within the same page (My Records / Shared).
 * Do **not** use for cross-route navigation (Stores / Orders / Requests → Navigation Tabs).
 * Command: `ext segmented-control solid equal md global-default`
 */

import type {
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_HOVER_MOTION_DEFAULT,
  TABS_FAMILY_SELECTION_MOTION_DEFAULT,
} from "@/features/ui-standards/tabs-family-animation-global-default";

export const SEGMENTED_CONTROL_GLOBAL_DEFAULT_COMMAND =
  "ext segmented-control solid equal md global-default" as const;

export const SEGMENTED_CONTROL_APPEARANCES = [
  "solid",
  "solid-soft",
  "soft",
  "raised",
  "outline",
] as const;

export type SegmentedControlAppearance =
  (typeof SEGMENTED_CONTROL_APPEARANCES)[number];

/** Soft neutral track · solid primary selection. */
export const SEGMENTED_CONTROL_DEFAULT_APPEARANCE: SegmentedControlAppearance =
  "solid";

export const SEGMENTED_CONTROL_DEFAULT_EQUAL_WIDTH = true as const;
export const SEGMENTED_CONTROL_DEFAULT_SIZE = "md" as const;

/** MD total track height including padding (Checkout / Button-aligned). */
export const SEGMENTED_CONTROL_MD_HEIGHT_PX = 40 as const;
/** Track padding inside MD shell. */
export const SEGMENTED_CONTROL_MD_TRACK_PADDING_PX = 4 as const;
/** Selected sliding pill height inside MD track. */
export const SEGMENTED_CONTROL_MD_PILL_HEIGHT_PX = 32 as const;

/**
 * Compact SM — Home Financial Overview (Lent / Owe / Store) and other dense chrome.
 * Independent of Checkout MD 40px. Do not let MD height cascade into SM consumers.
 */
export const SEGMENTED_CONTROL_SM_HEIGHT_PX = 32 as const;
export const SEGMENTED_CONTROL_SM_TRACK_PADDING_PX = 2 as const;
export const SEGMENTED_CONTROL_SM_PILL_HEIGHT_PX = 28 as const;
/** Compact label type (12px / 600). */
export const SEGMENTED_CONTROL_SM_TYPE_SIZE = "0.75rem" as const;
export const SEGMENTED_CONTROL_SM_TYPE_WEIGHT = 600 as const;
/** Compact horizontal pad (~0.55rem). */
export const SEGMENTED_CONTROL_SM_SEGMENT_PAD_X = "0.55rem" as const;

/** Segment label type — Solid Pill MD recipe. */
export const SEGMENTED_CONTROL_TYPE_SIZE = "0.875rem" as const; /* 14px */
export const SEGMENTED_CONTROL_TYPE_WEIGHT = 500 as const;
export const SEGMENTED_CONTROL_SEGMENT_PAD_X_PX = 16 as const;
export const SEGMENTED_CONTROL_ICON_SIZE_PX = 16 as const;
export const SEGMENTED_CONTROL_ICON_GAP_PX = 8 as const;

/** Checkout Preferred Period equal min segment width. */
export const SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX = 94 as const;
/** Checkout Fulfillment equal min segment width. */
export const SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX = 116 as const;

export const SEGMENTED_CONTROL_SHAPES = ["auto", "pill"] as const;
export type SegmentedControlShape = (typeof SEGMENTED_CONTROL_SHAPES)[number];

/** Default follows Preferences button radius. Pass `pill` for a fixed capsule. */
export const SEGMENTED_CONTROL_DEFAULT_SHAPE: SegmentedControlShape = "auto";

export const SEGMENTED_CONTROL_DEFAULT_SELECTION_MOTION: TabsFamilySelectionMotion =
  TABS_FAMILY_SELECTION_MOTION_DEFAULT;
export const SEGMENTED_CONTROL_DEFAULT_HOVER_MOTION: TabsFamilyHoverMotion =
  TABS_FAMILY_HOVER_MOTION_DEFAULT;

/** Selected Solid Primary uses accessible `--exs-primary-solid` + white FG. */
export const SEGMENTED_CONTROL_SOLID_USES_PRIMARY_SOLID = true as const;

/** Reusable MD spacing recipe for Studio + Checkout. */
export const SEGMENTED_CONTROL_MD_SPACING = {
  heightPx: SEGMENTED_CONTROL_MD_HEIGHT_PX,
  trackPaddingPx: SEGMENTED_CONTROL_MD_TRACK_PADDING_PX,
  pillHeightPx: SEGMENTED_CONTROL_MD_PILL_HEIGHT_PX,
  typeSize: SEGMENTED_CONTROL_TYPE_SIZE,
  typeWeight: SEGMENTED_CONTROL_TYPE_WEIGHT,
  segmentPadXPx: SEGMENTED_CONTROL_SEGMENT_PAD_X_PX,
  iconSizePx: SEGMENTED_CONTROL_ICON_SIZE_PX,
  iconGapPx: SEGMENTED_CONTROL_ICON_GAP_PX,
  minSegmentPeriodPx: SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX,
  minSegmentFulfillmentPx: SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX,
} as const;

/** Compact SM spacing recipe — Financial Overview heading switch. */
export const SEGMENTED_CONTROL_SM_SPACING = {
  heightPx: SEGMENTED_CONTROL_SM_HEIGHT_PX,
  trackPaddingPx: SEGMENTED_CONTROL_SM_TRACK_PADDING_PX,
  pillHeightPx: SEGMENTED_CONTROL_SM_PILL_HEIGHT_PX,
  typeSize: SEGMENTED_CONTROL_SM_TYPE_SIZE,
  typeWeight: SEGMENTED_CONTROL_SM_TYPE_WEIGHT,
  segmentPadX: SEGMENTED_CONTROL_SM_SEGMENT_PAD_X,
} as const;
