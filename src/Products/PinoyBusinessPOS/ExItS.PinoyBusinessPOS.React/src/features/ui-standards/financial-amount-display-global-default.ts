/**
 * ExItS 2030 — Financial amount display (list + inline rows) (LOCKED).
 * Command: `ext financial-amount-display global-default`
 *
 * Use shared `MoneyDisplay` from `@/components/exits/MoneyDisplay` — never duplicate amount chrome.
 */
export const FINANCIAL_AMOUNT_DISPLAY_GLOBAL_DEFAULT_COMMAND =
  "ext financial-amount-display global-default" as const;

/** Compact list rows (Utang accounts, similar financial lists). */
export const FINANCIAL_AMOUNT_LIST_FONT_SIZE = "1rem" as const; /* 16px */
export const FINANCIAL_AMOUNT_LIST_FONT_WEIGHT = 600 as const;

/** Monetary values must never wrap across lines in list/table financial UI. */
export const FINANCIAL_AMOUNT_DISPLAY_NOWRAP = true as const;

export const FINANCIAL_AMOUNT_DISPLAY_TABULAR = true as const;