/**
 * Compact Order Summary — GLOBAL default (LOCKED).
 * Receipt-style product + financial summary for Checkout and Order Details.
 *
 * Command: `ext compact-order-summary receipt global-default`
 */

export const COMPACT_ORDER_SUMMARY_GLOBAL_DEFAULT_COMMAND =
  "ext compact-order-summary receipt global-default" as const;

export const COMPACT_ORDER_SUMMARY_QTY_SIZE = "0.8125rem" as const; // 13px
export const COMPACT_ORDER_SUMMARY_QTY_WEIGHT = 500 as const;
export const COMPACT_ORDER_SUMMARY_NAME_SIZE = "0.875rem" as const; // 14px
export const COMPACT_ORDER_SUMMARY_NAME_WEIGHT = 500 as const;
export const COMPACT_ORDER_SUMMARY_UNIT_SIZE = "0.75rem" as const; // 12px
export const COMPACT_ORDER_SUMMARY_UNIT_WEIGHT = 400 as const;
export const COMPACT_ORDER_SUMMARY_AMOUNT_SIZE = "0.875rem" as const; // 14px
export const COMPACT_ORDER_SUMMARY_AMOUNT_WEIGHT = 500 as const;
export const COMPACT_ORDER_SUMMARY_ROW_MIN_PX = 28 as const;

export const COMPACT_ORDER_SUMMARY_SUBTOTAL_SIZE = "0.875rem" as const; // 14px
export const COMPACT_ORDER_SUMMARY_SUBTOTAL_WEIGHT = 500 as const;
export const COMPACT_ORDER_SUMMARY_TOTAL_LABEL_SIZE = "0.875rem" as const; // 14px
export const COMPACT_ORDER_SUMMARY_TOTAL_LABEL_WEIGHT = 600 as const;
export const COMPACT_ORDER_SUMMARY_TOTAL_AMOUNT_SIZE = "1.25rem" as const; // 20px
export const COMPACT_ORDER_SUMMARY_TOTAL_AMOUNT_WEIGHT = 600 as const;

/** Section surface chrome shared with checkout / order-detail cards. */
export const COMPACT_ORDER_SUMMARY_SECTION_RADIUS_PX = 16 as const;
export const COMPACT_ORDER_SUMMARY_SECTION_PAD_PX = 16 as const;
export const COMPACT_ORDER_SUMMARY_SECTION_GAP_PX = 12 as const;
