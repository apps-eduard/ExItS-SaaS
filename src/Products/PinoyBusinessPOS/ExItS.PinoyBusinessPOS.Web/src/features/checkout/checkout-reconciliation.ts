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
    if (error.status === 409 && error.problem.outcomeCode === IDEMPOTENCY_PAYLOAD_MISMATCH) {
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
 * - `not_recorded`: the server answered that the organization has no sale with this id.
 * - `unreachable`: no answer (network or server failure).
 * - `cannot_verify`: the server answered but this session may not read sales (for example 403).
 */
export type CheckoutLookupOutcome =
  | { kind: "recorded"; sale: PosSaleDto }
  | { kind: "not_recorded" }
  | { kind: "unreachable" }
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
  | { kind: "reconciled"; attempt: CheckoutAttemptRecord; outcome: CheckoutLookupOutcome };

/**
 * Decide whether a new confirmation may be sent. An earlier attempt with an unknown outcome is
 * looked up first. Submission always reuses that attempt's sale id, so the server's idempotency
 * guarantees one sale at most; a fresh id is only issued once no attempt is open in the scope.
 */
export async function prepareCheckoutSubmission(input: {
  journal: CheckoutRecoveryJournal;
  scope: CheckoutAttemptScope;
  summary: CheckoutAttemptSummary;
  newSaleId: string;
  lookup: (saleId: string) => Promise<PosSaleDto>;
  /** The caller holds the scope's submission lock (`CheckoutRecoveryJournal.runExclusive`). */
  exclusive?: boolean;
}): Promise<CheckoutSubmissionPlan> {
  const { journal, scope, summary, newSaleId, lookup } = input;
  const claimOptions = { exclusive: input.exclusive ?? false };
  try {
    const claim = await journal.claim(scope, summary, newSaleId, claimOptions);
    if (claim.kind === "claimed") {
      return { kind: "submit", attempt: claim.attempt, reused: claim.reused };
    }
    if (claim.kind === "busy") {
      return { kind: "busy", attempt: claim.attempt };
    }

    const attempt = claim.attempt;
    const outcome = await lookupCheckoutSale(lookup, attempt.saleId);
    switch (outcome.kind) {
      case "recorded":
        await journal.complete(attempt.saleId);
        return { kind: "reconciled", attempt, outcome };
      case "not_recorded": {
        await journal.markNotRecorded(attempt.saleId);
        const retry = await journal.claim(scope, summary, newSaleId, claimOptions);
        if (retry.kind === "claimed") {
          return { kind: "submit", attempt: retry.attempt, reused: retry.reused };
        }
        return retry.kind === "busy"
          ? { kind: "busy", attempt: retry.attempt }
          : { kind: "reconciled", attempt: retry.attempt, outcome: { kind: "unreachable" } };
      }
      case "cannot_verify": {
        // The session may not read sales, but resending the same sale id cannot record twice:
        // the server replays the recorded sale or reports the id as already used.
        await journal.markUnverified(attempt.saleId);
        const retry = await journal.claim(scope, summary, newSaleId, claimOptions);
        if (retry.kind === "claimed") {
          return { kind: "submit", attempt: retry.attempt, reused: true };
        }
        return retry.kind === "busy"
          ? { kind: "busy", attempt: retry.attempt }
          : { kind: "reconciled", attempt: retry.attempt, outcome };
      }
      case "unreachable":
        await journal.markChecked(attempt.saleId);
        return { kind: "reconciled", attempt, outcome };
    }
  } catch (error) {
    if (error instanceof CheckoutRecoveryUnavailableError) {
      return { kind: "unavailable", reason: error.reason };
    }
    throw error;
  }
}
