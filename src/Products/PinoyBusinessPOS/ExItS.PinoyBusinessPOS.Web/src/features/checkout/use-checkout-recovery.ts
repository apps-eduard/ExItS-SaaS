import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  getCheckoutRecoveryJournal,
  type CheckoutAttemptRecord,
  type CheckoutAttemptScope,
  type CheckoutRecoveryJournal,
  type CheckoutScopeOverflowRecord,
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
  /**
   * `confirmation: "required"`: the current cart may be this purchase (it was sent under this
   * sale id, or has the same items) but is not proven to be; it is held until the cashier
   * confirms a separate sale.
   */
  | { status: "recorded"; saleId: string; sale: PosSaleDto; confirmation?: "required" }
  | {
      status: "overflow";
      saleId: string;
      evictedCount: number;
      confirmation: "required";
    }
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
 * How the checkout page finishes a sale the server confirmed (B6.1.2). Every recorded answer is
 * handed to `recorded`, which decides from the live cart whether to finish it, hold it or only
 * inform; the page owns the view it shows. `pendingSaleId` is the sale id the live cart was sent
 * under whose outcome is unknown: it is checked even when no journal record is left (another window
 * removed it), so the cart can never be sent again under a new id.
 *
 * Each answer carries the scope (user, organization, branch) it was asked for (B6.1.3). With a
 * settlement the page owns the journal record of a recorded sale: it removes it once the cart is
 * finished or ruled out, and keeps it while the cart is held or the scope has changed.
 */
export type CheckoutSettlementOptions = {
  forceHold?: boolean;
  infoDismissed?: boolean;
  passiveHoldRead?: boolean;
};

export type CheckoutRecoverySettlement = {
  pendingSaleId: () => string | null;
  recorded: (
    saleId: string,
    sale: PosSaleDto,
    scope: CheckoutAttemptScope,
    options?: CheckoutSettlementOptions,
  ) => Promise<unknown>;
  notRecorded: (saleId: string, scope: CheckoutAttemptScope) => void;
  overflow?: (overflow: CheckoutScopeOverflowRecord, scope: CheckoutAttemptScope) => boolean;
};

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
  sessionKey?: number | string;
  online: boolean;
  lookup: ((saleId: string) => Promise<PosSaleDto>) | null;
  journal?: CheckoutRecoveryJournal;
  settlement?: CheckoutRecoverySettlement;
}) {
  const journal = useMemo(() => input.journal ?? getCheckoutRecoveryJournal(), [input.journal]);
  const [view, setView] = useState<CheckoutRecoveryView>({ status: "none" });
  const { scope, sessionKey, online, lookup } = input;
  const settlementRef = useRef(input.settlement);
  settlementRef.current = input.settlement;
  const scopeKey = scope ? `${scope.userId}|${scope.organizationId}|${scope.branchId}` : null;
  /** The scope and session epoch rendered now; a stale run applies nothing. */
  const liveScopeKeyRef = useRef(scopeKey);
  liveScopeKeyRef.current = scopeKey;
  const liveSessionKeyRef = useRef(sessionKey);
  liveSessionKeyRef.current = sessionKey;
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
    const runScopeKey = scopeKey;
    const runSessionKey = sessionKey;
    const current = () =>
      run === runRef.current &&
      liveScopeKeyRef.current === runScopeKey &&
      liveSessionKeyRef.current === runSessionKey;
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
    /** One completion path for every recorded answer; without a page, only the notice. */
    const settleRecorded = async (
      saleId: string,
      sale: PosSaleDto,
      options?: CheckoutSettlementOptions,
    ): Promise<unknown> => {
      const settlement = settlementRef.current;
      if (settlement && scope) {
        return options !== undefined
          ? settlement.recorded(saleId, sale, scope, options)
          : settlement.recorded(saleId, sale, scope);
      }
      if (!options?.infoDismissed) {
        show({ status: "recorded", saleId, sale });
      }
      return options?.infoDismissed ? "dismissed" : "informed";
    };
    const notRecorded = (saleId: string) => {
      if (scope) {
        settlementRef.current?.notRecorded(saleId, scope);
      }
    };
    /** The live cart's own unresolved sale, when the journal holds nothing for it any more. */
    const reconcileCartSale = async (): Promise<boolean> => {
      const saleId = settlementRef.current?.pendingSaleId() ?? null;
      if (!saleId || !online || !lookup) {
        return false;
      }
      show({ status: "checking", saleId });
      const outcome = await lookupCheckoutSale(lookup, saleId);
      if (!current()) {
        return true;
      }
      if (outcome.kind === "recorded") {
        await settleRecorded(saleId, outcome.sale);
        return true;
      }
      if (outcome.kind === "not_recorded") {
        notRecorded(saleId);
        show({ status: "none" });
        return true;
      }
      show(viewForOutcome(saleId, outcome));
      return true;
    };
    const reconcileDecisionHolds = async (): Promise<boolean> => {
      if (!scope) {
        return false;
      }
      let holds: CheckoutAttemptRecord[];
      let scopeOverflow: CheckoutScopeOverflowRecord | null;
      try {
        [holds, scopeOverflow] = await Promise.all([
          journal.listDecisionHolds(scope),
          journal.getScopeOverflow(scope),
        ]);
      } catch {
        return false;
      }
      if (!current() || (holds.length === 0 && !scopeOverflow)) {
        return false;
      }
      void requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true });
      if (!online || !lookup) {
        if (holds.length > 0) {
          show({ status: "unknown", saleId: holds[0]!.saleId, reason: "offline" });
          return true;
        }
        if (scopeOverflow && settlementRef.current?.overflow) {
          const handled = settlementRef.current.overflow(scopeOverflow, scope);
          if (handled) {
            return true;
          }
          return false;
        }
        if (scopeOverflow) {
          show({
            status: "overflow",
            saleId: scopeOverflow.lastEvictedSaleId,
            evictedCount: scopeOverflow.evictedCount,
            confirmation: "required",
          });
          return true;
        }
        return false;
      }
      let informationalSale: { saleId: string; sale: PosSaleDto } | null = null;
      for (const hold of holds) {
        if (!hold.infoDismissedAt) {
          show({ status: "checking", saleId: hold.saleId });
        }
        const outcome = await lookupCheckoutSale(lookup, hold.saleId);
        if (!current()) {
          return true;
        }
        if (outcome.kind === "not_recorded") {
          await journal.complete(hold.saleId, scope, { observed: hold }).catch(() => undefined);
          continue;
        }
        if (outcome.kind !== "recorded") {
          show(viewForOutcome(hold.saleId, outcome));
          return true;
        }
        const infoDismissed = Boolean(hold.infoDismissedAt);
        const settled = await settleRecorded(hold.saleId, outcome.sale, {
          infoDismissed,
          passiveHoldRead: true,
        });
        if (!current()) {
          return true;
        }
        if (settled === "finished" || settled === "held") {
          return true;
        }
        if (!infoDismissed) {
          informationalSale ??= { saleId: hold.saleId, sale: outcome.sale };
        }
      }
      if (scopeOverflow) {
        if (settlementRef.current?.overflow) {
          const handled = settlementRef.current.overflow(scopeOverflow, scope);
          if (!current()) {
            return true;
          }
          if (handled) {
            return true;
          }
        } else {
          show({
            status: "overflow",
            saleId: scopeOverflow.lastEvictedSaleId,
            evictedCount: scopeOverflow.evictedCount,
            confirmation: "required",
          });
          return true;
        }
      }
      if (informationalSale) {
        show({
          status: "recorded",
          saleId: informationalSale.saleId,
          sale: informationalSale.sale,
        });
        return true;
      }
      return false;
    };
    const runContextKey = `${scopeKey ?? ""}|${String(sessionKey ?? "")}`;
    if (refsScopeKeyRef.current !== runContextKey) {
      refsScopeKeyRef.current = runContextKey;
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
        await settleRecorded(pendingSaleId, outcome.sale);
        return;
      }
      if (outcome.kind !== "not_recorded") {
        show({ status: "resolved_elsewhere", saleId: pendingSaleId });
        return;
      }
      // The server never recorded it: nothing is owed, carry on with what the journal holds.
      notRecorded(pendingSaleId);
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
        if (attempt) {
          notRecorded(attempt.saleId);
        }
        if (!(await reconcileCartSale()) && !(await reconcileDecisionHolds()) && current()) {
          show({ status: "none" });
        }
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
      if (outcome.kind === "recorded" && settlementRef.current) {
        // The page removes or transitions the record; a bare settlement stub falls back to complete.
        observe(null);
        const settledResult = await settleRecorded(attempt.saleId, outcome.sale);
        if (settledResult === undefined) {
          await journal.complete(attempt.saleId, scope, { observed: attempt }).catch(() => undefined);
        }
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
      if (outcome.kind === "recorded") {
        // Settled: no later confirmation may expect this attempt to be open.
        observe(null);
        await settleRecorded(attempt.saleId, outcome.sale);
        return;
      }
      if (outcome.kind === "not_recorded") {
        notRecorded(attempt.saleId);
      }
      show(viewForOutcome(attempt.saleId, outcome));
      return;
    }
    show({ status: "busy" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scopeKey tracks scope content
  }, [journal, lookup, online, scopeKey, sessionKey, showResolvedElsewhere]);

  useEffect(() => {
    void reconcile();
  }, [reconcile]);

  const observedSaleId = useCallback(() => observedSaleIdRef.current, []);

  /** The page settled `saleId` itself; no later confirmation may expect it to be open. */
  const forget = useCallback((saleId: string) => {
    if (observedSaleIdRef.current === saleId) {
      observedSaleIdRef.current = null;
    }
    if (resolvedElsewhereRef.current === saleId) {
      resolvedElsewhereRef.current = null;
    }
  }, []);

  return {
    journal,
    view,
    setView,
    checkNow: reconcile,
    observedSaleId,
    showResolvedElsewhere,
    forget,
  };
}
