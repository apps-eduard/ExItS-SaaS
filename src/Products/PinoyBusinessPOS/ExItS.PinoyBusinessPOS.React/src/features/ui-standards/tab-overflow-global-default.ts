/**
 * ExItS 2030 — Tabs-family horizontal overflow (LOCKED).
 * Command: `ext tab-overflow center-fit active-scroll global-default`
 *
 * Shared by Navigation Tabs · Filter Tabs · Segmented Control (fitContent).
 * Owned by `ExitsTabOverflow` + `scrollExitsTabIntoView`.
 */

export const TAB_OVERFLOW_GLOBAL_DEFAULT_COMMAND =
  "ext tab-overflow center-fit active-scroll global-default" as const;

/** Center the group when all items fit. */
export const TAB_OVERFLOW_FIT_ALIGN = "center" as const;
/** Start-align when overflowing so first/last remain reachable. */
export const TAB_OVERFLOW_OVERFLOW_ALIGN = "start" as const;

/** Edge inset when scrolling an active middle tab into view. */
export const TAB_OVERFLOW_ACTIVE_EDGE_PAD_PX = 12 as const;

/** Reserved chevron slot width while overflowing (both sides). */
export const TAB_OVERFLOW_CHEVRON_WIDTH = "1.75rem" as const;

/** List edge padding while overflowing so first/last are not clipped. */
export const TAB_OVERFLOW_EDGE_PAD = "0.5rem" as const;

/**
 * Active-tab scroll policy:
 * - first → scrollLeft 0
 * - last → scrollLeft max
 * - middle → fully into view (horizontal only)
 * Triggers: mount · selection · resize · label/count mutations
 * Reduced motion → instant (`auto`)
 */
export const TAB_OVERFLOW_ACTIVE_SCROLL = "first-last-middle" as const;

export const TAB_OVERFLOW_SHARED_COMPONENT = "ExitsTabOverflow" as const;
