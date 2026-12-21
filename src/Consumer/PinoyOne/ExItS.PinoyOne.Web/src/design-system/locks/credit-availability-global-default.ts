/**
 * Credit Availability — GLOBAL default (LOCKED).
 * Premium Utang credit visualization for Checkout (informational projection).
 *
 * Command: `ext credit-availability projected bar global-default`
 */

export const CREDIT_AVAILABILITY_GLOBAL_DEFAULT_COMMAND =
  "ext credit-availability projected bar global-default" as const;

/** Hero available amount */
export const CREDIT_AVAILABILITY_AMOUNT_SIZE = "1.5rem" as const; // 24px
export const CREDIT_AVAILABILITY_AMOUNT_WEIGHT = 600 as const;

/** Remaining % of approved limit */
export const CREDIT_AVAILABILITY_PERCENT_SIZE = "0.8125rem" as const; // 13px
export const CREDIT_AVAILABILITY_PERCENT_WEIGHT = 600 as const;

/** Read-only progress */
export const CREDIT_AVAILABILITY_BAR_HEIGHT_PX = 8 as const;
export const CREDIT_AVAILABILITY_BAR_RADIUS = "9999px" as const; // Pill
export const CREDIT_AVAILABILITY_PROGRESS_MS = 300 as const;

/** Low remaining threshold (exclusive upper bound for warning band starts at this). */
export const CREDIT_AVAILABILITY_LOW_PERCENT = 20 as const;

export type CreditAvailabilityTone = "primary" | "warning" | "danger";

export function safeCreditMoney(value: number | null | undefined): number {
  if (value == null || !Number.isFinite(value)) return 0;
  return value;
}

export function clampCreditPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * Projected remaining credit after placing the current order.
 * Informational only — does not mutate server balances.
 */
export function projectCreditAvailability(input: {
  creditLimit?: number | null;
  availableCredit?: number | null;
  outstandingBalance?: number | null;
  pendingOrders?: number | null;
  /** Payable total including delivery fee when applicable. */
  orderTotal?: number | null;
}): {
  creditLimit: number;
  availableCredit: number;
  outstandingBalance: number;
  pendingOrders: number;
  orderTotal: number;
  remainingAfterOrder: number;
  /** Unclamped remaining ÷ limit × 100 (0 when limit ≤ 0). */
  remainingPercentOfLimit: number;
  /** Visual bar 0–100. */
  progressPercent: number;
  tone: CreditAvailabilityTone;
  insufficient: boolean;
} {
  const creditLimit = safeCreditMoney(input.creditLimit);
  const availableCredit = safeCreditMoney(input.availableCredit);
  const outstandingBalance = safeCreditMoney(input.outstandingBalance);
  const pendingOrders = safeCreditMoney(input.pendingOrders);
  const orderTotal = Math.round(safeCreditMoney(input.orderTotal) * 100) / 100;
  const remainingAfterOrder =
    Math.round((availableCredit - orderTotal) * 100) / 100;
  const insufficient = remainingAfterOrder < 0 || orderTotal > availableCredit;

  let remainingPercentOfLimit = 0;
  if (creditLimit > 0) {
    remainingPercentOfLimit =
      Math.round((remainingAfterOrder / creditLimit) * 10000) / 100;
  } else if (remainingAfterOrder > 0) {
    // No approved limit — treat as unknown capacity; show empty danger bar.
    remainingPercentOfLimit = 0;
  }

  const progressPercent = clampCreditPercent(remainingPercentOfLimit);

  let tone: CreditAvailabilityTone = "danger";
  if (!insufficient && remainingPercentOfLimit > CREDIT_AVAILABILITY_LOW_PERCENT) {
    tone = "primary";
  } else if (!insufficient && remainingPercentOfLimit > 0) {
    tone = "warning";
  } else {
    tone = "danger";
  }

  return {
    creditLimit,
    availableCredit,
    outstandingBalance,
    pendingOrders,
    orderTotal,
    remainingAfterOrder,
    remainingPercentOfLimit,
    progressPercent,
    tone,
    insufficient,
  };
}
