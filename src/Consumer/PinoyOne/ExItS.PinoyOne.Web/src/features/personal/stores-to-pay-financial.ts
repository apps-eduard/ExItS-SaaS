/**
 * Client-side Store financial aggregation for Signature Financial Carousel.
 * Uses per-store linked-customer statements only — no invented accounting rules.
 * Cross-store unpaid-order counts are not available from current APIs (null).
 */

export type StoreStatementCreditSlice = {
  outstandingBalance: number;
  currency: string;
  creditStatus?: string | null;
  creditLimit?: number | null;
  availableCredit?: number;
  pendingOnlineUtangCommitment?: number;
};

export type StoresToPayFinancialAggregate = {
  /** Sum of outstanding when currencyConsistent; otherwise null (do not mix currencies). */
  totalOutstanding: number | null;
  currency: string | null;
  currencyConsistent: boolean;
  /**
   * Distinct unpaid order count — not exposed by Personal aggregate APIs.
   * Always null until a backend summary exists.
   */
  unpaidOrderCount: number | null;
  /** Sum of creditLimit for Approved/Available facilities with a positive limit. */
  totalActiveCreditLimit: number;
  /** Count of stores with an active (Approved/Available) credit facility. */
  activeCreditFacilityCount: number;
  /** Count of stores reporting a positive creditLimit (incl. paused/disabled with residual limit). */
  assignedCreditFacilityCount: number;
  /**
   * Credit used for active facilities: max(0, limit − availableCredit) per store, then summed.
   * Matches statement available math (outstanding + pending reservation) without inventing a ledger.
   */
  creditUsed: number | null;
  /** Sum of availableCredit for active facilities only (not transferable across stores). */
  availableCredit: number | null;
  /** creditUsed / totalActiveCreditLimit × 100 when denominator > 0; else null. */
  utilizationPercent: number | null;
  /** Outstanding > 0 while no active credit facilities remain. */
  hasDebtWithoutActiveCredit: boolean;
  panel:
    | "no-credit"
    | "unused-credit"
    | "consumed-credit"
    | "debt-without-credit"
    | "unavailable";
};

function normalizeStatus(status: string | null | undefined): string {
  return (status ?? "").trim().toLowerCase();
}

/** Buyer/POS labels that mean an active spendable facility. */
export function isActiveStoreCreditFacility(
  creditStatus: string | null | undefined,
  creditLimit: number | null | undefined,
): boolean {
  if (creditLimit == null || !(creditLimit > 0)) return false;
  const s = normalizeStatus(creditStatus);
  if (!s) return true;
  return s === "available" || s === "approved";
}

/** Limit present but not currently spendable (paused/disabled/etc.). */
export function isAssignedInactiveStoreCredit(
  creditStatus: string | null | undefined,
  creditLimit: number | null | undefined,
): boolean {
  if (creditLimit == null || !(creditLimit > 0)) return false;
  if (isActiveStoreCreditFacility(creditStatus, creditLimit)) return false;
  const s = normalizeStatus(creditStatus);
  return (
    s === "paused" ||
    s === "disabled" ||
    s === "closed" ||
    s === "unavailable"
  );
}

export function computeUtilizationPercent(
  creditUsed: number,
  creditLimit: number,
): number | null {
  if (!(creditLimit > 0) || !Number.isFinite(creditLimit) || !Number.isFinite(creditUsed)) {
    return null;
  }
  return (creditUsed / creditLimit) * 100;
}

export function utilizationPresentationBand(
  percent: number | null,
): "normal" | "approaching" | "near" | "full" | "exceeded" | "none" {
  if (percent == null || !Number.isFinite(percent)) return "none";
  if (percent > 100) return "exceeded";
  if (percent >= 100) return "full";
  if (percent >= 90) return "near";
  if (percent >= 70) return "approaching";
  return "normal";
}

/** Progress width 0–100; visual cap at 100 while percent may exceed. */
export function utilizationBarWidthPercent(percent: number | null): number {
  if (percent == null || !Number.isFinite(percent) || percent <= 0) return 0;
  return Math.min(100, percent);
}

export function aggregateStoresToPayFinancial(
  statements: readonly StoreStatementCreditSlice[],
  options: { statementsUnavailable?: boolean } = {},
): StoresToPayFinancialAggregate {
  if (options.statementsUnavailable) {
    return {
      totalOutstanding: null,
      currency: null,
      currencyConsistent: true,
      unpaidOrderCount: null,
      totalActiveCreditLimit: 0,
      activeCreditFacilityCount: 0,
      assignedCreditFacilityCount: 0,
      creditUsed: null,
      availableCredit: null,
      utilizationPercent: null,
      hasDebtWithoutActiveCredit: false,
      panel: "unavailable",
    };
  }

  if (statements.length === 0) {
    return {
      totalOutstanding: 0,
      currency: "PHP",
      currencyConsistent: true,
      unpaidOrderCount: null,
      totalActiveCreditLimit: 0,
      activeCreditFacilityCount: 0,
      assignedCreditFacilityCount: 0,
      creditUsed: null,
      availableCredit: null,
      utilizationPercent: null,
      hasDebtWithoutActiveCredit: false,
      panel: "no-credit",
    };
  }

  const currencies = new Set(
    statements.map((s) => (s.currency || "PHP").toUpperCase()),
  );
  const currencyConsistent = currencies.size <= 1;
  const currency = currencyConsistent
    ? [...currencies][0] ?? "PHP"
    : null;

  let totalOutstanding = 0;
  for (const s of statements) {
    totalOutstanding += s.outstandingBalance > 0 ? s.outstandingBalance : 0;
  }

  let totalActiveCreditLimit = 0;
  let activeCreditFacilityCount = 0;
  let assignedCreditFacilityCount = 0;
  let creditUsedSum = 0;
  let availableSum = 0;
  let hasActiveCreditMath = false;

  for (const s of statements) {
    const limit = s.creditLimit;
    if (limit != null && limit > 0) {
      assignedCreditFacilityCount += 1;
    }
    if (!isActiveStoreCreditFacility(s.creditStatus, limit)) continue;
    const activeLimit = limit as number;
    activeCreditFacilityCount += 1;
    totalActiveCreditLimit += activeLimit;
    const available = Math.max(0, s.availableCredit ?? 0);
    availableSum += available;
    creditUsedSum += Math.max(0, activeLimit - available);
    hasActiveCreditMath = true;
  }

  const creditUsed = hasActiveCreditMath ? creditUsedSum : null;
  const availableCredit = hasActiveCreditMath ? availableSum : null;
  const utilizationPercent =
    hasActiveCreditMath && totalActiveCreditLimit > 0
      ? computeUtilizationPercent(creditUsedSum, totalActiveCreditLimit)
      : null;

  const outstandingValue = currencyConsistent ? totalOutstanding : null;
  const hasDebtWithoutActiveCredit =
    (outstandingValue ?? 0) > 0 && activeCreditFacilityCount === 0;

  let panel: StoresToPayFinancialAggregate["panel"] = "no-credit";
  if (!currencyConsistent) {
    panel = "unavailable";
  } else if (hasDebtWithoutActiveCredit) {
    panel = "debt-without-credit";
  } else if (activeCreditFacilityCount === 0 && totalOutstanding <= 0) {
    panel = "no-credit";
  } else if (totalOutstanding <= 0 && totalActiveCreditLimit > 0) {
    panel = "unused-credit";
  } else {
    panel = "consumed-credit";
  }

  return {
    totalOutstanding: outstandingValue,
    currency,
    currencyConsistent,
    unpaidOrderCount: null,
    totalActiveCreditLimit,
    activeCreditFacilityCount,
    assignedCreditFacilityCount,
    creditUsed,
    availableCredit,
    utilizationPercent,
    hasDebtWithoutActiveCredit,
    panel,
  };
}
