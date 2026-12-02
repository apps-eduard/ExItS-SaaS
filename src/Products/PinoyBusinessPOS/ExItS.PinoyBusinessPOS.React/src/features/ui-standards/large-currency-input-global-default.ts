/**
 * ExItS 2030 — Large Currency Input (LOCKED).
 * Command: `ext large-currency-input global-default`
 *
 * Hero money fields (Lend/Borrow amount, emphasis totals) — one shared shell.
 * Focus: Signature Accent Edge (`field-focus-global-default.ts`).
 */
import { FIELD_FOCUS_MOTION_DEFAULT } from "@/features/ui-standards/field-focus-global-default";

export const LARGE_CURRENCY_INPUT_GLOBAL_DEFAULT_COMMAND =
  "ext large-currency-input global-default" as const;

/** Locked field height — taller than unified 40px MD field. */
export const LARGE_CURRENCY_INPUT_HEIGHT_PX = 64 as const;

/** Amount typography inside the shell. */
export const LARGE_CURRENCY_INPUT_AMOUNT_FONT_SIZE_PX = 32 as const;
export const LARGE_CURRENCY_INPUT_AMOUNT_FONT_WEIGHT = 600 as const;

/** Currency symbol — inside shell, muted. */
export const LARGE_CURRENCY_INPUT_SYMBOL_FONT_SIZE_PX = 24 as const;

/** Horizontal padding inside the bordered shell. */
export const LARGE_CURRENCY_INPUT_PADDING_INLINE_PX = 16 as const;

export const LARGE_CURRENCY_INPUT_ICON_GAP_PX = 8 as const;

export const LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL = "₱" as const;

export const LARGE_CURRENCY_INPUT_FOCUS_MOTION = FIELD_FOCUS_MOTION_DEFAULT;