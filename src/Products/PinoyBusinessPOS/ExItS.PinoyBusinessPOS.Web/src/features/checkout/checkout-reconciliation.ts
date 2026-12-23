import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { isLikelyNetworkFailure } from "@/connectivity/network-failure";
import {
  CheckoutRecoveryUnavailableError,
  type CheckoutAttemptRecord,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
  type CheckoutRecoveryJournal,
} from "@/features/checkout/checkout-recovery-journal";

/** Server error code for a sale id the organization has not recorded. */
export const SALE_NOT_FOUND_ERROR_CODE = "pos.sale.not_found";
/** Idempotency outcome when the same sale id was already recorded with a different payload. */
export const IDEMPOTENCY_PAYLOAD_MISMATCH = "conflict_payload_mismatch";
/** Domain error code when the same sale id was already recorded with a different payload. */
export const SALE_ID_PAYLOAD_MISMATCH_ERROR_CODE = "pos.sale.id_payload_mismatch";

/**
 * What a checkout POST failure means for the money:
 * - `recorded_elsewhere`: the sale id is already recorded (by an earlier request with another cart).
 * - `ambiguous`: the request may have been committed; only the server can say.
 * - `rejected`: the server answered and refused; nothing was recorded under this id.
 */
export type CheckoutFailureClass =
  { kind: "recorded_elsewhere"; saleId: string } | { kind: "ambiguous" } | { kind: "rejected" };

export function classifyCheckoutFailure(error: unknown, saleId: string): CheckoutFailureClass {
  if (error instanceof PosApiError) {
    if (
      error.status === 409 &&
      (error.problem.outcomeCode === IDEMPOTENCY_PAYLOAD_MISMATCH ||
        error.problem.errorCode === SALE_ID_PAYLOAD_MISMATCH_ERROR_CODE)
    ) {
      return { kind: "recorded_elsewhere", saleId: error.problem.serverReference ?? saleId };
    }
    // A gateway or server error can arrive after the sale committed.
    if (error.status >= 500 || error.status === 408) {
      return { kind: "ambiguous" };
    }
    return { kind: "rejected" };
  }
  if (isLikelyNetworkFailure(error)) {
    return { kind: "ambiguous" };
  }
  // Unknown client-side failure before or after sending: treat as unknown, never as rejected.
  return { kind: "ambiguous" };
}

/**
 * Authoritative status of a sale id, read from the server.
 * - `recorded`: the server returned the sale.
 * - `not_recorded`: the server answered that the organization has no sale with this id. This is
 *   the only proof of absence: a 404 without the not-found code (a proxy, a missing route) is not.
 * - `unreachable`: no usable answer: network failure, timeout (408), server failure (5xx) or
 *   throttling (429, `throttled`). It says nothing about the sale and never frees the id.
 * - `cannot_verify`: the server answered but this session may not read sales: expired session
 *   (401), forbidden (403) or an unexpected 404. Resending the same sale id stays safe because the
 *   server's idempotency replays or refuses it.
 */
export type CheckoutLookupOutcome =
  | { kind: "recorded"; sale: PosSaleDto }
  | { kind: "not_recorded" }
  | { kind: "unreachable"; throttled?: true }
  | { kind: "cannot_verify"; status: number };

export async function lookupCheckoutSale(
  lookup: (saleId: string) => Promise<PosSaleDto>,
  saleId: string,
): Promise<CheckoutLookupOutcome> {
  try {
    const sale = await lookup(saleId);
    return { kind: "recorded", sale };
  } catch (error) {
    if (error instanceof PosApiError) {
      if (error.status === 404 && error.problem.errorCode === SALE_NOT_FOUND_ERROR_CODE) {
        return { kind: "not_recorded" };
      }
      if (error.status === 429) {
        return { kind: "unreachable", throttled: true };
      }
      if (error.status >= 500 || error.status === 408) {
        return { kind: "unreachable" };
      }
      return { kind: "cannot_verify", status: error.status };
    }
    return { kind: "unreachable" };
  }
}

export type CheckoutSubmissionPlan =
  /** Submit with this sale id. `reused` means it is the reserved id of an earlier attempt. */
  | { kind: "submit"; attempt: CheckoutAttemptRecord; reused: boolean }
  /** Do not submit: another tab of this device is confirming a sale in this scope. */
  | { kind: "busy"; attempt: CheckoutAttemptRecord }
  /** Do not submit: durable recovery cannot be established on this device. */
  | { kind: "unavailable"; reason: CheckoutRecoveryUnavailableError["reason"] }
  /** Do not submit: an earlier attempt was reconciled and needs the cashier's attention. */
  | { kind: "reconciled"; attempt: CheckoutAttemptRecord; outcome: CheckoutLookupOutcome }
  /**
   * Do not submit: another tab resolved the attempt this one was working on. The cashier must
   * review it; a fresh sale id is never issued on the strength of a stale view.
   */
  | { kind: "resolved_elsewhere"; saleId: string };

/** Re-reads after another tab changes an attempt mid-reconciliation are bounded. */
const MAX_RECONCILE_ROUNDS = 4;

/**
 * Decide whether a new confirmation may be sent. An earlier attempt with an unknown outcome is
 * looked up first. Submission always reuses that attempt's sale id, so the server's idempotency
 * guarantees one sale at most; a fresh id is only issued once no attempt is open in the scope.
 *
 * Every decision made from a server answer is applied only to the attempt that was read
 * (`observed`) and is followed by a claim that names that attempt (`expectSaleId`). If another
 * tab confirmed, replaced or advanced the attempt in the meantime, the result is
 * `resolved_elsewhere` or a fresh round, never a new sale id.
 */
export async function prepareCheckoutSubmission(input: {
  journal: CheckoutRecoveryJournal;
  scope: CheckoutAttemptScope;
  summary: CheckoutAttemptSummary;
  newSaleId: string;
  lookup: (saleId: string) => Promise<PosSaleDto>;
  /** The caller holds the scope's submission lock (`CheckoutRecoveryJournal.runExclusive`). */
  exclusive?: boolean;
  /** The attempt this caller has already shown the cashier; it must still be the open one. */
  expectSaleId?: string;
  /**
   * `false`: a recorded attempt is left in the journal for the caller, which removes it only once
   * the cashier's cart is finished or ruled out (a held cart keeps it across reloads).
   */
  completeRecorded?: boolean;
}): Promise<CheckoutSubmissionPlan> {
  const { journal, scope, summary, newSaleId, lookup } = input;
  let expectSaleId = input.expectSaleId;
  let lastAttempt: CheckoutAttemptRecord | null = null;
  try {
    for (let round = 0; round < MAX_RECONCILE_ROUNDS; round += 1) {
      const claim = await journal.claim(scope, summary, newSaleId, {
        exclusive: input.exclusive ?? false,
        ...(expectSaleId !== undefined ? { expectSaleId } : {}),
      });
      if (claim.kind === "claimed") {
        return { kind: "submit", attempt: claim.attempt, reused: claim.reused };
      }
      if (claim.kind === "busy") {
        return { kind: "busy", attempt: claim.attempt };
      }
      if (claim.kind === "changed") {
        return {
          kind: "resolved_elsewhere",
          saleId: expectSaleId ?? claim.attempt?.saleId ?? "",
        };
      }

      const attempt = claim.attempt;
      lastAttempt = attempt;
      // From here every step is about this attempt; if it disappears the retry must stop.
      expectSaleId = attempt.saleId;
      const outcome = await lookupCheckoutSale(lookup, attempt.saleId);
      switch (outcome.kind) {
        case "recorded":
          if (input.completeRecorded !== false) {
            await journal.complete(attempt.saleId, scope, { observed: attempt });
          }
          return { kind: "reconciled", attempt, outcome };
        case "unreachable":
          // Only a courtesy timestamp; a missing or advanced record changes nothing here.
          await journal.markChecked(attempt.saleId, { observed: attempt });
          return { kind: "reconciled", attempt, outcome };
        case "not_recorded":
        case "cannot_verify": {
          // The session may not read sales, but resending the same sale id cannot record twice:
          // the server replays the recorded sale or reports the id as already used.
          const moved =
            outcome.kind === "not_recorded"
              ? await journal.markNotRecorded(attempt.saleId, { observed: attempt })
              : await journal.markUnverified(attempt.saleId, { observed: attempt });
          if (moved.kind === "gone") {
            return { kind: "resolved_elsewhere", saleId: attempt.saleId };
          }
          // `updated`: claim it. `changed`: another tab moved it; read it again.
          continue;
        }
      }
    }
    return lastAttempt
      ? { kind: "busy", attempt: lastAttempt }
      : { kind: "resolved_elsewhere", saleId: expectSaleId ?? "" };
  } catch (error) {
    if (error instanceof CheckoutRecoveryUnavailableError) {
      return { kind: "unavailable", reason: error.reason };
    }
    throw error;
  }
}