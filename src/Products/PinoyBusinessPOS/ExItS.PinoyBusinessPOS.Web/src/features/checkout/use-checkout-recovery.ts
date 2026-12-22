import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

/** Why the server could not confirm the sale: shown so the cashier knows what to do next. */
export type CheckoutUnknownReason = "offline" | "network" | "throttled";
export type CheckoutUnverifiedReason = "session" | "permission" | "unexpected";

/**
 * What the checkout page shows about an earlier attempt in this scope. Views carry the sale id
 * (the attempt's identity), never the stored record.
 * - `recorded`: an earlier attempt was recorded; the current cart was not submitted.
 * - `unknown`: an earlier attempt's outcome could not be confirmed (no usable server answer).
 * - `unverified`: the server answered, but this session may not read the sale.
 * - `resolved_elsewhere`: another window finished with the attempt this one was showing. Charging
 *   again is blocked until the server confirms what happened to that sale.
 * - `busy`: a sale in this scope is being confirmed on this device right now.
 */
export type CheckoutRecoveryView =
  | { status: "none" }
  | { status: "checking"; saleId: string }
  | { status: "recorded"; saleId: string; sale: PosSaleDto }
  | { status: "unknown"; saleId: string; reason: CheckoutUnknownReason }
  | { status: "unverified"; saleId: string; reason: CheckoutUnverifiedReason }
  | { status: "resolved_elsewhere"; saleId: string }
  | { status: "busy" };

function unverifiedReason(status: number): CheckoutUnverifiedReason {
  if (status === 401) {
    return "session";
  }
  return status === 403 ? "permission" : "unexpected";
}

export function viewForOutcome(
  saleId: string,
  outcome: CheckoutLookupOutcome,
): CheckoutRecoveryView {
  switch (outcome.kind) {
    case "recorded":
      return { status: "recorded", saleId, sale: outcome.sale };
    case "not_recorded":
      return { status: "none" };
    case "cannot_verify":
      return { status: "unverified", saleId, reason: unverifiedReason(outcome.status) };
    case "unreachable":
      return {
        status: "unknown",
        saleId,
        reason: outcome.throttled ? "throttled" : "network",
      };
  }
}

function viewForStoredAttempt(attempt: CheckoutAttemptRecord): CheckoutRecoveryView {
  return attempt.state === "unverified"
    ? { status: "unverified", saleId: attempt.saleId, reason: "permission" }
    : { status: "unknown", saleId: attempt.saleId, reason: "offline" };
}

/** Another window may advance the same attempt while this one reads it; re-reads are bounded. */
const MAX_ROUNDS = 3;

/**
 * Loads any open checkout attempt for this user, organization and branch and reconciles it with
 * the server by reading the sale (never by resending it). Runs on mount and on `checkNow`.
 *
 * `checkNow` always asks the server when online, whatever the attempt's state (an unverified
 * attempt is looked up again too). Each answer is applied only to the attempt that was read: if
 * another window has confirmed, replaced or advanced it, this window never overwrites that and
 * never turns the stale view into a new transaction.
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
  const runRef = useRef(0);
  /** The attempt this window last read (any state); the confirm button must still find it. */
  const observedSaleIdRef = useRef<string | null>(null);
  /** An attempt another window resolved; held until the server says what became of it. */
  const resolvedElsewhereRef = useRef<string | null>(null);
  /** The scope the references above belong to; another account or branch starts empty. */
  const refsScopeKeyRef = useRef<string | null>(null);

  const showResolvedElsewhere = useCallback((saleId: string) => {
    resolvedElsewhereRef.current = saleId;
    observedSaleIdRef.current = saleId;
    setView({ status: "resolved_elsewhere", saleId });
  }, []);

  const reconcile = useCallback(async (): Promise<void> => {
    const run = ++runRef.current;
    const current = () => run === runRef.current;
    const show = (next: CheckoutRecoveryView) => {
      if (current()) {
        setView(next);
      }
    };
    /** A run superseded by a newer one (another account, branch or check) changes nothing. */
    const observe = (saleId: string | null) => {
      if (current()) {
        observedSaleIdRef.current = saleId;
      }
    };
    if (refsScopeKeyRef.current !== scopeKey) {
      refsScopeKeyRef.current = scopeKey;
      observedSaleIdRef.current = null;
      resolvedElsewhereRef.current = null;
    }
    if (!scope || !journal.supported) {
      observe(null);
      show({ status: "none" });
      return;
    }

    const pendingSaleId = resolvedElsewhereRef.current;
    if (pendingSaleId) {
      if (!online || !lookup) {
        show({ status: "resolved_elsewhere", saleId: pendingSaleId });
        return;
      }
      show({ status: "checking", saleId: pendingSaleId });
      const outcome = await lookupCheckoutSale(lookup, pendingSaleId);
      if (!current()) {
        return;
      }
      if (outcome.kind === "recorded") {
        resolvedElsewhereRef.current = null;
        observedSaleIdRef.current = null;
        show({ status: "recorded", saleId: pendingSaleId, sale: outcome.sale });
        return;
      }
      if (outcome.kind !== "not_recorded") {
        show({ status: "resolved_elsewhere", saleId: pendingSaleId });
        return;
      }
      // The server never recorded it: nothing is owed, carry on with what the journal holds.
      resolvedElsewhereRef.current = null;
      observedSaleIdRef.current = null;
    }

    for (let round = 0; round < MAX_ROUNDS; round += 1) {
      let attempt: CheckoutAttemptRecord | null;
      try {
        attempt = await journal.findActiveAttempt(scope);
      } catch {
        // Unavailable storage is reported when the cashier confirms, not on page load.
        observe(null);
        show({ status: "none" });
        return;
      }
      if (!current()) {
        return;
      }
      observe(attempt?.saleId ?? null);
      if (!attempt || attempt.state === "not_recorded") {
        show({ status: "none" });
        return;
      }
      const lockHeld = await journal.isSubmissionLockHeld(scope);
      if (lockHeld === true || (lockHeld === null && journal.leaseIsLiveElsewhere(attempt))) {
        show({ status: "busy" });
        return;
      }
      void requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true });
      if (!online || !lookup) {
        show(viewForStoredAttempt(attempt));
        return;
      }
      show({ status: "checking", saleId: attempt.saleId });
      const outcome = await lookupCheckoutSale(lookup, attempt.saleId);
      if (!current()) {
        return;
      }
      let moved: "applied" | "gone" | "changed" = "applied";
      try {
        if (outcome.kind === "recorded") {
          const result = await journal.complete(attempt.saleId, scope, { observed: attempt });
          // Already removed by another window: the server's answer still stands.
          moved = result.kind === "changed" ? "changed" : "applied";
        } else {
          const result =
            outcome.kind === "not_recorded"
              ? await journal.markNotRecorded(attempt.saleId, { observed: attempt })
              : outcome.kind === "cannot_verify"
                ? await journal.markUnverified(attempt.saleId, { observed: attempt })
                : await journal.markChecked(attempt.saleId, { observed: attempt });
          moved = result.kind === "updated" ? "applied" : result.kind;
        }
      } catch {
        // The view still reflects the server's answer; the record is reconciled on the next check.
      }
      if (!current()) {
        return;
      }
      if (moved === "gone") {
        showResolvedElsewhere(attempt.saleId);
        return;
      }
      if (moved === "changed") {
        continue;
      }
      show(viewForOutcome(attempt.saleId, outcome));
      return;
    }
    show({ status: "busy" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scopeKey tracks scope content
  }, [journal, lookup, online, scopeKey, showResolvedElsewhere]);

  useEffect(() => {
    void reconcile();
  }, [reconcile]);

  const observedSaleId = useCallback(() => observedSaleIdRef.current, []);

  return {
    journal,
    view,
    setView,
    checkNow: reconcile,
    observedSaleId,
    showResolvedElsewhere,
  };
}
