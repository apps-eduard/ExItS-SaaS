import { useCallback, useEffect, useMemo, useState } from "react";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  getCheckoutRecoveryJournal,
  type CheckoutAttemptRecord,
  type CheckoutAttemptScope,
  type CheckoutRecoveryJournal,
} from "@/features/checkout/checkout-recovery-journal";
import {
  lookupCheckoutSale,
  type CheckoutLookupOutcome,
} from "@/features/checkout/checkout-reconciliation";
import { requestPersistentStorageIfJustified } from "@/storage/pos-storage-health";

/**
 * What the checkout page shows about an earlier attempt in this scope.
 * - `recorded`: an earlier attempt was recorded; the current cart was not submitted.
 * - `unknown`: an earlier attempt's outcome could not be confirmed (no server answer).
 * - `unverified`: the server answered, but this session may not read the sale.
 * - `busy`: a sale in this scope is being confirmed on this device right now.
 */
export type CheckoutRecoveryView =
  | { status: "none" }
  | { status: "checking"; attempt: CheckoutAttemptRecord }
  | { status: "recorded"; attempt: CheckoutAttemptRecord; sale: PosSaleDto }
  | { status: "unknown"; attempt: CheckoutAttemptRecord }
  | { status: "unverified"; attempt: CheckoutAttemptRecord }
  | { status: "busy" };

export function viewForOutcome(
  attempt: CheckoutAttemptRecord,
  outcome: CheckoutLookupOutcome,
): CheckoutRecoveryView {
  switch (outcome.kind) {
    case "recorded":
      return { status: "recorded", attempt, sale: outcome.sale };
    case "not_recorded":
      return { status: "none" };
    case "cannot_verify":
      return { status: "unverified", attempt };
    case "unreachable":
      return { status: "unknown", attempt };
  }
}

/**
 * Loads any open checkout attempt for this user, organization and branch and reconciles it with
 * the server by reading the sale (never by resending it). Runs on mount and on `checkNow`.
 */
export function useCheckoutRecovery(input: {
  scope: CheckoutAttemptScope | null;
  online: boolean;
  lookup: ((saleId: string) => Promise<PosSaleDto>) | null;
  journal?: CheckoutRecoveryJournal;
}) {
  const journal = useMemo(() => input.journal ?? getCheckoutRecoveryJournal(), [input.journal]);
  const [view, setView] = useState<CheckoutRecoveryView>({ status: "none" });
  const { scope, online, lookup } = input;
  const scopeKey = scope ? `${scope.userId}|${scope.organizationId}|${scope.branchId}` : null;

  const reconcile = useCallback(async (): Promise<void> => {
    if (!scope || !journal.supported) {
      setView({ status: "none" });
      return;
    }
    let attempt: CheckoutAttemptRecord | null;
    try {
      attempt = await journal.findActiveAttempt(scope);
    } catch {
      // Unavailable storage is reported when the cashier confirms, not on page load.
      setView({ status: "none" });
      return;
    }
    if (!attempt || attempt.state === "not_recorded") {
      setView({ status: "none" });
      return;
    }
    const lockHeld = await journal.isSubmissionLockHeld(scope);
    if (lockHeld === true || (lockHeld === null && journal.leaseIsLiveElsewhere(attempt))) {
      setView({ status: "busy" });
      return;
    }
    if (attempt.state === "unverified") {
      setView({ status: "unverified", attempt });
      return;
    }
    void requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true });
    if (!online || !lookup) {
      setView({ status: "unknown", attempt });
      return;
    }
    setView({ status: "checking", attempt });
    const outcome = await lookupCheckoutSale(lookup, attempt.saleId);
    try {
      if (outcome.kind === "recorded") {
        await journal.complete(attempt.saleId);
      } else if (outcome.kind === "not_recorded") {
        await journal.markNotRecorded(attempt.saleId);
      } else if (outcome.kind === "cannot_verify") {
        await journal.markUnverified(attempt.saleId);
      } else {
        await journal.markChecked(attempt.saleId);
      }
    } catch {
      // The view still reflects the server's answer; the record is reconciled on the next check.
    }
    setView(viewForOutcome(attempt, outcome));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scopeKey tracks scope content
  }, [journal, lookup, online, scopeKey]);

  useEffect(() => {
    void reconcile();
  }, [reconcile]);

  return { journal, view, setView, checkNow: reconcile };
}
