import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { sha256Hex } from "@/api/pos/pos-mutation-idempotency";

/**
 * Durable record of online checkout attempts whose outcome the server has not confirmed to this
 * device (B6). It holds the minimum needed to reconcile with the server: the sale id (the
 * server's idempotency key), the scope, and a summary the cashier can recognise.
 *
 * It never holds payment references, customer details, tokens, credentials or cart contents,
 * and it never replays a request. Records are scoped to one user, organization and branch, so a
 * different account on the same device never sees them, and sign-out does not delete them.
 */
export const CHECKOUT_RECOVERY_DB_NAME = "exits-pos-checkout-recovery" as const;
export const CHECKOUT_RECOVERY_DB_VERSION = 1;
const ATTEMPTS_STORE = "attempts";
const BY_SCOPE_INDEX = "byScope";

/** How long a tab's claim protects an in-flight submission if the tab dies without releasing it. */
export const CHECKOUT_RECOVERY_LEASE_MS = 120_000;

/**
 * Diagnostic reference horizon (not used for automatic deletion: unresolved `awaiting_decision`
 * holds never silently expire by wall clock — B6.1.5 / DEF-B614-03).
 */
export const CHECKOUT_DECISION_HOLD_TTL_MS = 24 * 60 * 60 * 1000;
/**
 * Bounded per-scope storage cap for `awaiting_decision` records. If capacity is ever exceeded,
 * a durable scope-level overflow record (`CheckoutScopeOverflowRecord`) is persisted in the same
 * IndexedDB transaction — independent of individual holds — so completing, dismissing or confirming
 * one sale never removes overflow protection for evicted unresolved transactions.
 */
export const CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE = 20;
const SCOPE_OVERFLOW_KEY_PREFIX = "__scope_overflow__|";

export function scopeOverflowRecordId(scopeKey: string): string {
  return `${SCOPE_OVERFLOW_KEY_PREFIX}${scopeKey}`;
}

/**
 * `submitting`: the request may be on the wire. `unknown`: the request was sent and the outcome is
 * not known. `not_recorded`: the server confirmed the sale id is not recorded; the id stays reserved
 * for the next submission in this scope so a late commit of the earlier request cannot duplicate it.
 * `unverified`: the server answered but this session may not read the sale; the id stays reserved
 * and may only be sent again, never replaced. `awaiting_decision`: the server confirmed the sale is
 * recorded, and the record stays until an owning cart finishes it or the cashier explicitly
 * acknowledges a separate purchase (`Sell as a separate sale`).
 */
export type CheckoutAttemptState =
  | "submitting"
  | "unknown"
  | "not_recorded"
  | "unverified"
  | "awaiting_decision";

function isReusable(state: CheckoutAttemptState): boolean {
  return state === "not_recorded" || state === "unverified";
}

function isDecisionHoldState(state: CheckoutAttemptState): boolean {
  return state === "awaiting_decision";
}

export type CheckoutAttemptScope = {
  userId: string;
  organizationId: string;
  branchId: string;
};

export type CheckoutAttemptSummary = {
  shiftId: string;
  amountToPay: number;
  lineCount: number;
  paymentMethod: string;
  /**
   * One-way SHA-256 of everything that defines the transaction: items, units, quantities,
   * discounts, price overrides, payment method and tender, buyer association, shift and the
   * amount shown to the cashier (`computeCheckoutTransactionFingerprint`). It is the transaction's
   * identity: only a cart with the same fingerprint may adopt this attempt's sale as its own.
   * The journal never stores the cart itself.
   */
  cartFingerprint: string;
};

export type CheckoutAttemptRecord = CheckoutAttemptScope &
  CheckoutAttemptSummary & {
    recordVersion: 1;
    saleId: string;
    scopeKey: string;
    state: CheckoutAttemptState;
    createdAt: string;
    updatedAt: string;
    lastCheckedAt: string | null;
    leaseOwner: string | null;
    leaseExpiresAt: number | null;
    /**
     * Incremented by every write. A decision made from a read is applied only if the revision is
     * still the one that was read, so a stale tab cannot overwrite another tab's progress.
     * Absent on records written before B6.1; read as 0.
     */
    revision?: number;
    /**
     * Fingerprint of the cart most recently sent under this sale id. It differs from
     * `cartFingerprint` (the original identity, never rewritten) when a different cart reused the
     * reserved id. Absent on records written before B6.1; read as `cartFingerprint`.
     */
    submittedFingerprint?: string;
    /** Set once any submission under this sale id entered an ambiguous outcome. */
    everAmbiguous?: true;
    /** Prior reusable state before an in-progress claim, so an unsent abort can restore it. */
    priorReusableState?: "not_recorded" | "unverified";
    /** Set when the cashier explicitly dismisses a non-blocking informational banner for this hold. */
    infoDismissedAt?: string;
    /** Set when per-scope decision holds overflowed bounded storage capacity (fail-safe hold). */
    holdOverflowed?: true;
  };

/** Revision of a record, with records from before B6.1 counting as revision 0. */
export function attemptRevision(record: CheckoutAttemptRecord): number {
  return record.revision ?? 0;
}

/**
 * Whether the sale recorded under this attempt belongs to the cart being confirmed now. True only
 * when the original transaction and the most recent submission are both this exact cart. A reused
 * id whose original cart differs is never attributed to the current cart.
 */
export function attemptBelongsToCart(
  record: CheckoutAttemptRecord,
  currentFingerprint: string,
): boolean {
  return (
    record.cartFingerprint === currentFingerprint &&
    (record.submittedFingerprint ?? record.cartFingerprint) === currentFingerprint
  );
}

export type CheckoutScopeOverflowRecord = CheckoutAttemptScope & {
  recordVersion: 1;
  saleId: string;
  scopeKey: string;
  recordKind: "scope_overflow";
  overflowedAt: string;
  updatedAt: string;
  evictedCount: number;
  lastEvictedSaleId: string;
  revision: number;
};

type StoredRecoveryRow = CheckoutAttemptRecord | CheckoutScopeOverflowRecord;

function isScopeOverflowRow(
  row: StoredRecoveryRow | undefined,
): row is CheckoutScopeOverflowRecord {
  return (
    row !== undefined &&
    (("recordKind" in row && row.recordKind === "scope_overflow") ||
      row.saleId.startsWith(SCOPE_OVERFLOW_KEY_PREFIX))
  );
}

function isAttemptRow(row: StoredRecoveryRow | undefined): row is CheckoutAttemptRecord {
  return row !== undefined && !isScopeOverflowRow(row);
}

interface CheckoutRecoverySchema extends DBSchema {
  attempts: {
    key: string;
    value: StoredRecoveryRow;
    indexes: { byScope: string };
  };
}

type RecoveryDb = IDBPDatabase<CheckoutRecoverySchema>;

export type CheckoutClaimResult =
  | { kind: "claimed"; attempt: CheckoutAttemptRecord; reused: boolean }
  /** Another tab holds a live claim for this scope. */
  | { kind: "busy"; attempt: CheckoutAttemptRecord }
  /** An earlier attempt has an unknown outcome; reconcile with the server first. */
  | { kind: "needs_reconciliation"; attempt: CheckoutAttemptRecord }
  /**
   * The attempt the caller expected (`expectSaleId`) is gone or was replaced, so another tab
   * resolved it. Nothing was written: a retry never silently becomes a fresh transaction.
   */
  | { kind: "changed"; attempt: CheckoutAttemptRecord | null };

/**
 * Result of a guarded state change. `gone`: the attempt was removed (another tab confirmed it).
 * `changed`: it moved on since it was read. Neither is written over.
 */
export type CheckoutTransitionResult =
  | { kind: "updated"; attempt: CheckoutAttemptRecord }
  | { kind: "gone" }
  | { kind: "changed"; attempt: CheckoutAttemptRecord };

export type CheckoutReleaseResult =
  | { kind: "released" }
  | { kind: "retained"; attempt: CheckoutAttemptRecord }
  | { kind: "gone" }
  | { kind: "changed"; attempt: CheckoutAttemptRecord };
export type CheckoutCompletionResult =
  | { kind: "removed" }
  | { kind: "gone" }
  | { kind: "changed"; attempt: CheckoutAttemptRecord };

export type CheckoutTransitionGuard = {
  /** Apply only if the record is still the revision that was read. */
  observed?: CheckoutAttemptRecord;
  /** Apply only to the submission this tab itself claimed and still holds. */
  owned?: boolean;
};

/** Durable recovery could not be established; the caller must not submit. */
export class CheckoutRecoveryUnavailableError extends Error {
  readonly code = "checkout_recovery.unavailable" as const;

  constructor(readonly reason: "unsupported" | "quota_exceeded" | "write_failed" | "open_failed") {
    super(`Checkout recovery storage is unavailable (${reason}).`);
    this.name = "CheckoutRecoveryUnavailableError";
  }
}

export function checkoutAttemptScopeKey(scope: CheckoutAttemptScope): string {
  return `${scope.userId}|${scope.organizationId}|${scope.branchId}`;
}

function classifyStorageError(error: unknown): CheckoutRecoveryUnavailableError {
  if (error instanceof CheckoutRecoveryUnavailableError) {
    return error;
  }
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String((error as { name?: unknown }).name)
      : "";
  return new CheckoutRecoveryUnavailableError(
    name === "QuotaExceededError" ? "quota_exceeded" : "write_failed",
  );
}

export type CheckoutRecoveryJournalOptions = {
  /** False simulates a browser without IndexedDB. */
  available?: boolean;
  now?: () => number;
  tabId?: string;
  /** Web Locks manager; `null` simulates a browser without it. Defaults to `navigator.locks`. */
  locks?: CheckoutLockManager | null;
};

export type CheckoutLockManager = {
  request(
    name: string,
    options: { ifAvailable: true },
    callback: (lock: unknown) => Promise<void>,
  ): Promise<unknown>;
  query(): Promise<{ held?: { name?: string }[] }>;
};

export type CheckoutExclusiveResult<T> = { kind: "ran"; value: T } | { kind: "busy" };

function defaultLockManager(): CheckoutLockManager | null {
  if (typeof navigator === "undefined") {
    return null;
  }
  const locks = (navigator as Navigator & { locks?: CheckoutLockManager }).locks;
  return locks && typeof locks.request === "function" ? locks : null;
}

export function checkoutSubmissionLockName(scope: CheckoutAttemptScope): string {
  return `exits-pos-checkout:${checkoutAttemptScopeKey(scope)}`;
}

function createTabId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function indexedDbPresent(): boolean {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

export class CheckoutRecoveryJournal {
  private readonly available: boolean | undefined;
  private readonly now: () => number;
  readonly tabId: string;
  private readonly locks: CheckoutLockManager | null;
  private opening: Promise<RecoveryDb> | null = null;

  constructor(options: CheckoutRecoveryJournalOptions = {}) {
    this.available = options.available;
    this.now = options.now ?? (() => Date.now());
    this.tabId = options.tabId ?? createTabId();
    this.locks = options.locks === undefined ? defaultLockManager() : options.locks;
  }

  get supported(): boolean {
    return this.available ?? indexedDbPresent();
  }

  /**
   * Run `fn` while holding this scope's submission lock across every tab of the origin. The
   * browser releases a Web Lock when its tab closes or crashes, so a dead tab never blocks
   * checkout. Without Web Locks, `fn` runs with `exclusive = false` and the stored lease decides.
   */
  async runExclusive<T>(
    scope: CheckoutAttemptScope,
    fn: (exclusive: boolean) => Promise<T>,
  ): Promise<CheckoutExclusiveResult<T>> {
    if (!this.locks) {
      return { kind: "ran", value: await fn(false) };
    }
    let result: CheckoutExclusiveResult<T> = { kind: "busy" };
    await this.locks.request(
      checkoutSubmissionLockName(scope),
      { ifAvailable: true },
      async (lock) => {
        if (lock) {
          result = { kind: "ran", value: await fn(true) };
        }
      },
    );
    return result;
  }

  /** Whether any tab holds this scope's submission lock; `null` without Web Locks. */
  async isSubmissionLockHeld(scope: CheckoutAttemptScope): Promise<boolean | null> {
    if (!this.locks) {
      return null;
    }
    try {
      const snapshot = await this.locks.query();
      const name = checkoutSubmissionLockName(scope);
      return (snapshot.held ?? []).some((lock) => lock.name === name);
    } catch {
      return null;
    }
  }

  private open(): Promise<RecoveryDb> {
    if (!this.supported) {
      return Promise.reject(new CheckoutRecoveryUnavailableError("unsupported"));
    }
    if (this.opening) {
      return this.opening;
    }
    const opening = openDB<CheckoutRecoverySchema>(
      CHECKOUT_RECOVERY_DB_NAME,
      CHECKOUT_RECOVERY_DB_VERSION,
      {
        upgrade(db) {
          if (!db.objectStoreNames.contains(ATTEMPTS_STORE)) {
            const store = db.createObjectStore(ATTEMPTS_STORE, { keyPath: "saleId" });
            store.createIndex(BY_SCOPE_INDEX, "scopeKey");
          }
        },
        blocking: () => {
          void this.opening?.then((db) => db.close());
          this.opening = null;
        },
        terminated: () => {
          this.opening = null;
        },
      },
    );
    this.opening = opening.catch((error: unknown) => {
      this.opening = null;
      if (error instanceof CheckoutRecoveryUnavailableError) {
        throw error;
      }
      throw new CheckoutRecoveryUnavailableError("open_failed");
    });
    return this.opening;
  }

  private writeTx(db: RecoveryDb) {
    // Strict durability where supported: the record must survive a crash right after the commit.
    return db.transaction(ATTEMPTS_STORE, "readwrite", { durability: "strict" });
  }

  /** Attempts in this scope, oldest first. Passive read — never mutates records. */
  async listAttempts(scope: CheckoutAttemptScope): Promise<CheckoutAttemptRecord[]> {
    const db = await this.open();
    const rows = await db.getAllFromIndex(
      ATTEMPTS_STORE,
      BY_SCOPE_INDEX,
      checkoutAttemptScopeKey(scope),
    );
    return rows.filter(isAttemptRow).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  /** Active submission attempt in this scope (excludes confirmed `awaiting_decision` holds). */
  async findActiveAttempt(scope: CheckoutAttemptScope): Promise<CheckoutAttemptRecord | null> {
    const rows = await this.listAttempts(scope);
    return rows.find((row) => !isDecisionHoldState(row.state)) ?? null;
  }

  /**
   * Confirmed-recorded sales in this scope awaiting an explicit cashier decision or owning-cart
   * completion, newest first. Strictly read-only so passive reads never extend retention.
   */
  async listDecisionHolds(scope: CheckoutAttemptScope): Promise<CheckoutAttemptRecord[]> {
    const db = await this.open();
    const scopeKey = checkoutAttemptScopeKey(scope);
    try {
      const rows = await db.getAllFromIndex(ATTEMPTS_STORE, BY_SCOPE_INDEX, scopeKey);
      return rows
        .filter((row): row is CheckoutAttemptRecord => isAttemptRow(row) && isDecisionHoldState(row.state))
        .sort(
          (a, b) =>
            b.createdAt.localeCompare(a.createdAt) || b.saleId.localeCompare(a.saleId),
        );
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /**
   * Durable scope-level overflow status, independent of individual `awaiting_decision` holds.
   * Once any hold in `scope` was evicted under bounded capacity, this marker remains persisted
   * across partial completions, informational dismissals, reloads, sign-out/sign-in and tabs.
   */
  async getScopeOverflow(scope: CheckoutAttemptScope): Promise<CheckoutScopeOverflowRecord | null> {
    const db = await this.open();
    const scopeKey = checkoutAttemptScopeKey(scope);
    try {
      const direct = await db.get(ATTEMPTS_STORE, scopeOverflowRecordId(scopeKey));
      if (isScopeOverflowRow(direct)) {
        return direct;
      }
      const rows = await db.getAllFromIndex(ATTEMPTS_STORE, BY_SCOPE_INDEX, scopeKey);
      const legacyOverflowHold = rows.find(
        (row): row is CheckoutAttemptRecord => isAttemptRow(row) && row.holdOverflowed === true,
      );
      if (legacyOverflowHold) {
        return {
          recordVersion: 1,
          saleId: scopeOverflowRecordId(scopeKey),
          scopeKey,
          userId: scope.userId,
          organizationId: scope.organizationId,
          branchId: scope.branchId,
          recordKind: "scope_overflow",
          overflowedAt: legacyOverflowHold.updatedAt,
          updatedAt: legacyOverflowHold.updatedAt,
          evictedCount: 1,
          lastEvictedSaleId: legacyOverflowHold.saleId,
          revision: 1,
        };
      }
      return null;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /** True while another tab holds an unexpired submission lease on this attempt. */
  leaseIsLiveElsewhere(record: CheckoutAttemptRecord): boolean {
    return (
      record.leaseOwner !== null &&
      record.leaseOwner !== this.tabId &&
      record.leaseExpiresAt !== null &&
      record.leaseExpiresAt > this.now()
    );
  }

  /**
   * Claim the right to submit in this scope. Reuses an attempt the server confirmed as not
   * recorded (same sale id), refuses while another tab is submitting, and refuses while an
   * earlier outcome is unknown. The decision and the write happen in one transaction, so two
   * tabs cannot both claim. `exclusive` means the caller holds the submission lock, so a lease
   * from another tab can only belong to a tab that died.
   *
   * `expectSaleId` names the attempt the caller has been reasoning about. If that attempt is no
   * longer the open one (another tab confirmed or replaced it), nothing is written and the result
   * is `changed`: a retry never silently becomes a fresh transaction. A reused id keeps its
   * original identity (`cartFingerprint` and the summary); only `submittedFingerprint` follows
   * the cart that is being sent now.
   */
  async claim(
    scope: CheckoutAttemptScope,
    summary: CheckoutAttemptSummary,
    newSaleId: string,
    options: { exclusive?: boolean; expectSaleId?: string } = {},
  ): Promise<CheckoutClaimResult> {
    const db = await this.open();
    const scopeKey = checkoutAttemptScopeKey(scope);
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const existing = (await store.index(BY_SCOPE_INDEX).getAll(scopeKey))
        .filter(isAttemptRow)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const activeRows = existing.filter((row) => !isDecisionHoldState(row.state));
      const current = activeRows[0];
      let result: CheckoutClaimResult;
      if (
        options.expectSaleId !== undefined &&
        (!current || current.saleId !== options.expectSaleId)
      ) {
        result = { kind: "changed", attempt: current ?? null };
      } else if (current && !options.exclusive && this.leaseIsLiveElsewhere(current)) {
        result = { kind: "busy", attempt: current };
      } else if (current && !isReusable(current.state)) {
        // `submitting` without a live claim means the tab died mid-request: the outcome is unknown.
        const unknown: CheckoutAttemptRecord =
          current.state === "submitting"
            ? {
                ...current,
                state: "unknown",
                leaseOwner: null,
                leaseExpiresAt: null,
                updatedAt: nowIso,
                revision: attemptRevision(current) + 1,
                everAmbiguous: true,
              }
            : current;
        if (unknown !== current) {
          await store.put(unknown);
        }
        result = { kind: "needs_reconciliation", attempt: unknown };
      } else if (current) {
        // Reuse the reserved id. Its original identity is kept; only the submitted cart follows.
        const priorReusableState: "not_recorded" | "unverified" =
          current.state === "unverified" ? "unverified" : "not_recorded";
        const record: CheckoutAttemptRecord = {
          ...current,
          state: "submitting",
          updatedAt: nowIso,
          leaseOwner: this.tabId,
          leaseExpiresAt: nowMs + CHECKOUT_RECOVERY_LEASE_MS,
          revision: attemptRevision(current) + 1,
          submittedFingerprint: summary.cartFingerprint,
          priorReusableState,
        };
        await store.put(record);
        result = { kind: "claimed", attempt: record, reused: true };
      } else {
        const record: CheckoutAttemptRecord = {
          recordVersion: 1,
          saleId: newSaleId,
          scopeKey,
          userId: scope.userId,
          organizationId: scope.organizationId,
          branchId: scope.branchId,
          ...summary,
          state: "submitting",
          createdAt: nowIso,
          updatedAt: nowIso,
          lastCheckedAt: null,
          leaseOwner: this.tabId,
          leaseExpiresAt: nowMs + CHECKOUT_RECOVERY_LEASE_MS,
          revision: 1,
          submittedFingerprint: summary.cartFingerprint,
        };
        await store.put(record);
        result = { kind: "claimed", attempt: record, reused: false };
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /**
   * Read, validate and write in one transaction. A record that is missing is `gone`; a record
   * that fails the guard is `changed` and is not written. Without an explicit guard a record that
   * another tab is submitting right now (live lease) is never overwritten.
   */
  private async update(
    saleId: string,
    guard: CheckoutTransitionGuard,
    change: (record: CheckoutAttemptRecord) => CheckoutAttemptRecord,
  ): Promise<CheckoutTransitionResult> {
    const db = await this.open();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutTransitionResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else {
        const stale =
          guard.observed !== undefined &&
          (attemptRevision(record) !== attemptRevision(guard.observed) ||
            record.state !== guard.observed.state);
        const notOwned =
          guard.owned === true &&
          (record.state !== "submitting" || record.leaseOwner !== this.tabId);
        const submittingElsewhere =
          guard.owned !== true && record.state === "submitting" && this.leaseIsLiveElsewhere(record);
        if (stale || notOwned || submittingElsewhere) {
          result = { kind: "changed", attempt: record };
        } else {
          const next = { ...change(record), revision: attemptRevision(record) + 1 };
          await store.put(next);
          result = { kind: "updated", attempt: next };
        }
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /** The request left the device and its outcome is not known. */
  markUnknown(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => {
      const { priorReusableState: _unused, ...rest } = record;
      void _unused;
      return {
        ...rest,
        state: "unknown",
        leaseOwner: null,
        leaseExpiresAt: null,
        updatedAt: at,
        everAmbiguous: true,
      };
    });
  }

  /** The server confirmed this sale id is not recorded. The id stays reserved for this scope. */
  markNotRecorded(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => {
      const { priorReusableState: _unused, ...rest } = record;
      void _unused;
      return {
        ...rest,
        state: "not_recorded",
        leaseOwner: null,
        leaseExpiresAt: null,
        updatedAt: at,
        lastCheckedAt: at,
      };
    });
  }

  /** The server answered but this session may not read sales. The id may only be sent again. */
  markUnverified(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => {
      const { priorReusableState: _unused, ...rest } = record;
      void _unused;
      return {
        ...rest,
        state: "unverified",
        leaseOwner: null,
        leaseExpiresAt: null,
        updatedAt: at,
        lastCheckedAt: at,
        everAmbiguous: true,
      };
    });
  }

  /**
   * Release a claim whose request was aborted BEFORE `fetch()` was dispatched.
   * Restores a reused attempt to its prior reusable state, or deletes a brand-new unsent claim.
   */
  async releaseUnsent(
    saleId: string,
    scope: CheckoutAttemptScope,
    guard: CheckoutTransitionGuard = { owned: true },
  ): Promise<CheckoutReleaseResult> {
    const db = await this.open();
    const nowIso = new Date(this.now()).toISOString();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutReleaseResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else if (record.scopeKey !== checkoutAttemptScopeKey(scope)) {
        result = { kind: "changed", attempt: record };
      } else {
        const canReleaseOwnedSubmitting =
          record.state === "submitting" && record.leaseOwner === this.tabId;
        const canReleaseUnambiguousNotRecorded =
          record.state === "not_recorded" &&
          !record.everAmbiguous &&
          !record.priorReusableState;
        const notOwned =
          guard.owned === true &&
          !canReleaseOwnedSubmitting &&
          !canReleaseUnambiguousNotRecorded;
        if (notOwned) {
          result = { kind: "changed", attempt: record };
        } else if (record.priorReusableState || record.everAmbiguous) {
          const restoredState = record.priorReusableState ?? "not_recorded";
          const { priorReusableState: _unused, ...rest } = record;
          void _unused;
          const next: CheckoutAttemptRecord = {
            ...rest,
            state: restoredState,
            leaseOwner: null,
            leaseExpiresAt: null,
            updatedAt: nowIso,
            revision: attemptRevision(record) + 1,
          };
          await store.put(next);
          result = { kind: "retained", attempt: next };
        } else {
          await store.delete(saleId);
          result = { kind: "released" };
        }
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /**
   * Handle a definitive server rejection (e.g. 400/401/403/409 stock or concurrency/422).
   * If this sale id EVER had an earlier ambiguous outcome (such as a temporary 404 after a lost
   * response), it stays reserved (`not_recorded`) so an ambiguous id is never released prematurely;
   * otherwise the definitively rejected claim is removed cleanly.
   */
  async releaseRejected(
    saleId: string,
    scope: CheckoutAttemptScope,
    guard: CheckoutTransitionGuard = { owned: true },
  ): Promise<CheckoutReleaseResult> {
    const db = await this.open();
    const nowIso = new Date(this.now()).toISOString();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutReleaseResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else if (record.scopeKey !== checkoutAttemptScopeKey(scope)) {
        result = { kind: "changed", attempt: record };
      } else {
        const notOwned =
          guard.owned === true &&
          (record.state !== "submitting" || record.leaseOwner !== this.tabId);
        if (notOwned) {
          result = { kind: "changed", attempt: record };
        } else if (record.everAmbiguous) {
          const { priorReusableState: _unused, ...rest } = record;
          void _unused;
          const next: CheckoutAttemptRecord = {
            ...rest,
            state: "not_recorded",
            leaseOwner: null,
            leaseExpiresAt: null,
            updatedAt: nowIso,
            lastCheckedAt: nowIso,
            revision: attemptRevision(record) + 1,
            everAmbiguous: true,
          };
          await store.put(next);
          result = { kind: "retained", attempt: next };
        } else {
          await store.delete(saleId);
          result = { kind: "released" };
        }
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /**
   * Transition a confirmed-recorded sale into `awaiting_decision` so an informational notice in
   * another tab never wipes out a held cart's protection, while allowing different carts to check
   * out freely. Already-held records are returned untouched so passive reconciliation never
   * extends retention. If bounded storage capacity is exceeded, `holdOverflowed: true` is
   * persisted so checkout fails safely by requiring explicit confirmation.
   */
  async markAwaitingDecision(
    saleId: string,
    scope: CheckoutAttemptScope,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const db = await this.open();
    const scopeKey = checkoutAttemptScopeKey(scope);
    const nowMs = this.now();
    const nowIso = new Date(nowMs).toISOString();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutTransitionResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else if (record.scopeKey !== scopeKey) {
        result = { kind: "changed", attempt: record };
      } else {
        const stale =
          guard.observed !== undefined &&
          (attemptRevision(record) !== attemptRevision(guard.observed) ||
            record.state !== guard.observed.state);
        const submittingElsewhere =
          guard.owned !== true && record.state === "submitting" && this.leaseIsLiveElsewhere(record);
        if (stale || submittingElsewhere) {
          result = { kind: "changed", attempt: record };
        } else if (record.state === "awaiting_decision") {
          result = { kind: "updated", attempt: record };
        } else {
          const scopeRows = await store.index(BY_SCOPE_INDEX).getAll(scopeKey);
          const existingHolds = scopeRows.filter(
            (row): row is CheckoutAttemptRecord =>
              isAttemptRow(row) && isDecisionHoldState(row.state) && row.saleId !== saleId,
          );
          const overflowKey = scopeOverflowRecordId(scopeKey);
          const existingOverflowRaw = await store.get(overflowKey);
          const existingOverflow = isScopeOverflowRow(existingOverflowRaw)
            ? existingOverflowRaw
            : null;
          const willEvict = existingHolds.length + 1 > CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE;
          const willOverflow =
            willEvict ||
            existingOverflow !== null ||
            existingHolds.some((row) => row.holdOverflowed === true);

          const { priorReusableState: _unused, ...rest } = record;
          void _unused;
          const next: CheckoutAttemptRecord = {
            ...rest,
            state: "awaiting_decision",
            leaseOwner: null,
            leaseExpiresAt: null,
            updatedAt: nowIso,
            lastCheckedAt: nowIso,
            revision: attemptRevision(record) + 1,
            ...(willOverflow ? { holdOverflowed: true as const } : {}),
          };
          await store.put(next);

          if (willEvict) {
            // Trim excess rows oldest-first (preferring dismissed informational rows first),
            // while persisting a durable scope-level overflow record independent of individual holds.
            const evictionCandidates = [...existingHolds].sort((a, b) => {
              const aDismissed = a.infoDismissedAt ? 0 : 1;
              const bDismissed = b.infoDismissedAt ? 0 : 1;
              if (aDismissed !== bDismissed) {
                return aDismissed - bDismissed;
              }
              return (
                a.createdAt.localeCompare(b.createdAt) || a.saleId.localeCompare(b.saleId)
              );
            });
            const toDeleteCount =
              existingHolds.length + 1 - CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE;
            const evictedIds: string[] = [];
            for (let idx = 0; idx < toDeleteCount && idx < evictionCandidates.length; idx += 1) {
              const victim = evictionCandidates[idx]!;
              evictedIds.push(victim.saleId);
              await store.delete(victim.saleId);
            }
            if (evictedIds.length > 0) {
              const nextOverflow: CheckoutScopeOverflowRecord = {
                recordVersion: 1,
                saleId: overflowKey,
                scopeKey,
                userId: scope.userId,
                organizationId: scope.organizationId,
                branchId: scope.branchId,
                recordKind: "scope_overflow",
                overflowedAt: existingOverflow?.overflowedAt ?? nowIso,
                updatedAt: nowIso,
                evictedCount: (existingOverflow?.evictedCount ?? 0) + evictedIds.length,
                lastEvictedSaleId: evictedIds[evictedIds.length - 1]!,
                revision: (existingOverflow?.revision ?? 0) + 1,
              };
              await store.put(nextOverflow);
            }
          }
          result = { kind: "updated", attempt: next };
        }
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /**
   * Record that the cashier dismissed a non-blocking informational recovery banner for an
   * `awaiting_decision` sale, without deleting the hold or advancing `updatedAt`. Any matching
   * cart across reloads or tabs still requires explicit confirmation.
   */
  async dismissInformationalNotice(
    saleId: string,
    scope: CheckoutAttemptScope,
  ): Promise<CheckoutTransitionResult> {
    const db = await this.open();
    const scopeKey = checkoutAttemptScopeKey(scope);
    const nowIso = new Date(this.now()).toISOString();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutTransitionResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else if (record.scopeKey !== scopeKey || record.state !== "awaiting_decision") {
        result = { kind: "changed", attempt: record };
      } else if (record.infoDismissedAt) {
        result = { kind: "updated", attempt: record };
      } else {
        const next: CheckoutAttemptRecord = {
          ...record,
          infoDismissedAt: nowIso,
          revision: attemptRevision(record) + 1,
        };
        await store.put(next);
        result = { kind: "updated", attempt: next };
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /** Record a status check that could not reach a conclusion. */
  markChecked(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => ({
      ...record,
      lastCheckedAt: at,
      updatedAt: at,
    }));
  }

  /**
   * The server confirmed the sale is recorded. Only then is the record removed, and only the
   * record in `scope` that passes the guard: another account's or branch's record, a revision
   * other than the one observed, or a submission another tab is sending right now is left alone.
   */
  async complete(
    saleId: string,
    scope: CheckoutAttemptScope,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutCompletionResult> {
    const db = await this.open();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let result: CheckoutCompletionResult;
      if (!isAttemptRow(record)) {
        result = { kind: "gone" };
      } else if (record.scopeKey !== checkoutAttemptScopeKey(scope)) {
        result = { kind: "changed", attempt: record };
      } else {
        const stale =
          guard.observed !== undefined &&
          (attemptRevision(record) !== attemptRevision(guard.observed) ||
            record.state !== guard.observed.state);
        const notOwned =
          guard.owned === true &&
          (record.state !== "submitting" || record.leaseOwner !== this.tabId);
        // A caller holding the exact revision has already ruled out a live submitter (lock or
        // lease); without a guard, a submission another tab is sending now is never removed.
        const submittingElsewhere =
          guard.owned !== true &&
          guard.observed === undefined &&
          record.state === "submitting" &&
          this.leaseIsLiveElsewhere(record);
        if (stale || notOwned || submittingElsewhere) {
          result = { kind: "changed", attempt: record };
        } else {
          await store.delete(saleId);
          result = { kind: "removed" };
        }
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  close(): void {
    void this.opening?.then((db) => db.close()).catch(() => undefined);
    this.opening = null;
  }
}

let sharedJournal: CheckoutRecoveryJournal | null = null;

/** One journal per tab, so the tab id behind every lease is stable. */
export function getCheckoutRecoveryJournal(): CheckoutRecoveryJournal {
  sharedJournal ??= new CheckoutRecoveryJournal();
  return sharedJournal;
}

/** @internal Tests only. */
export function resetCheckoutRecoveryJournalForTests(
  journal: CheckoutRecoveryJournal | null,
): void {
  sharedJournal?.close();
  sharedJournal = journal;
}

/** Stable fingerprint of the cart shape and amount. Not a secret; used only for recognition. */
export async function computeCartFingerprint(
  cartSignature: string,
  amountToPay: number,
): Promise<string> {
  const text = `${cartSignature}|${amountToPay.toFixed(2)}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  return sha256Hex(text);
}
