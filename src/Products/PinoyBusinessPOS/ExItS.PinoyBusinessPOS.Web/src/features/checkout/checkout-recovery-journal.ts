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
 * `submitting`: the request may be on the wire. `unknown`: the request was sent and the outcome is
 * not known. `not_recorded`: the server confirmed the sale id is not recorded; the id stays reserved
 * for the next submission in this scope so a late commit of the earlier request cannot duplicate it.
 * `unverified`: the server answered but this session may not read the sale; the id stays reserved
 * and may only be sent again, never replaced.
 */
export type CheckoutAttemptState = "submitting" | "unknown" | "not_recorded" | "unverified";

function isReusable(state: CheckoutAttemptState): boolean {
  return state === "not_recorded" || state === "unverified";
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

interface CheckoutRecoverySchema extends DBSchema {
  attempts: {
    key: string;
    value: CheckoutAttemptRecord;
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

/** Result of `complete`. `changed`: a different scope's or a newer record; it was kept. */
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

  /** Attempts in this scope, oldest first. */
  async listAttempts(scope: CheckoutAttemptScope): Promise<CheckoutAttemptRecord[]> {
    const db = await this.open();
    const rows = await db.getAllFromIndex(
      ATTEMPTS_STORE,
      BY_SCOPE_INDEX,
      checkoutAttemptScopeKey(scope),
    );
    return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async findActiveAttempt(scope: CheckoutAttemptScope): Promise<CheckoutAttemptRecord | null> {
    const rows = await this.listAttempts(scope);
    return rows[0] ?? null;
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
      const existing = (await store.index(BY_SCOPE_INDEX).getAll(scopeKey)).sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt),
      );
      const current = existing[0];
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
              }
            : current;
        if (unknown !== current) {
          await store.put(unknown);
        }
        result = { kind: "needs_reconciliation", attempt: unknown };
      } else if (current) {
        // Reuse the reserved id. Its original identity is kept; only the submitted cart follows.
        const record: CheckoutAttemptRecord = {
          ...current,
          state: "submitting",
          updatedAt: nowIso,
          leaseOwner: this.tabId,
          leaseExpiresAt: nowMs + CHECKOUT_RECOVERY_LEASE_MS,
          revision: attemptRevision(current) + 1,
          submittedFingerprint: summary.cartFingerprint,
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
      if (!record) {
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
    return this.update(saleId, guard, (record) => ({
      ...record,
      state: "unknown",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
    }));
  }

  /** The server confirmed this sale id is not recorded. The id stays reserved for this scope. */
  markNotRecorded(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => ({
      ...record,
      state: "not_recorded",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
      lastCheckedAt: at,
    }));
  }

  /** The server answered but this session may not read sales. The id may only be sent again. */
  markUnverified(
    saleId: string,
    guard: CheckoutTransitionGuard = {},
  ): Promise<CheckoutTransitionResult> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, guard, (record) => ({
      ...record,
      state: "unverified",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
      lastCheckedAt: at,
    }));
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
      if (!record) {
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
