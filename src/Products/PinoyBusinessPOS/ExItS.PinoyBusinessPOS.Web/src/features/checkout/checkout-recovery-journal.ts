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
  /** SHA-256 of the cart shape; lets the tab that rebuilt the same cart recognise its sale. */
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
  };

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
  | { kind: "needs_reconciliation"; attempt: CheckoutAttemptRecord };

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
   */
  async claim(
    scope: CheckoutAttemptScope,
    summary: CheckoutAttemptSummary,
    newSaleId: string,
    options: { exclusive?: boolean } = {},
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
      if (current && !options.exclusive && this.leaseIsLiveElsewhere(current)) {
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
              }
            : current;
        if (unknown !== current) {
          await store.put(unknown);
        }
        result = { kind: "needs_reconciliation", attempt: unknown };
      } else {
        const record: CheckoutAttemptRecord = {
          recordVersion: 1,
          saleId: current?.saleId ?? newSaleId,
          scopeKey,
          userId: scope.userId,
          organizationId: scope.organizationId,
          branchId: scope.branchId,
          ...summary,
          state: "submitting",
          createdAt: current?.createdAt ?? nowIso,
          updatedAt: nowIso,
          lastCheckedAt: current?.lastCheckedAt ?? null,
          leaseOwner: this.tabId,
          leaseExpiresAt: nowMs + CHECKOUT_RECOVERY_LEASE_MS,
        };
        await store.put(record);
        result = { kind: "claimed", attempt: record, reused: Boolean(current) };
      }
      await tx.done;
      return result;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  private async update(
    saleId: string,
    change: (record: CheckoutAttemptRecord) => CheckoutAttemptRecord,
  ): Promise<CheckoutAttemptRecord | null> {
    const db = await this.open();
    try {
      const tx = this.writeTx(db);
      const store = tx.objectStore(ATTEMPTS_STORE);
      const record = await store.get(saleId);
      let next: CheckoutAttemptRecord | null = null;
      if (record) {
        next = change(record);
        await store.put(next);
      }
      await tx.done;
      return next;
    } catch (error) {
      throw classifyStorageError(error);
    }
  }

  /** The request left the device and its outcome is not known. */
  markUnknown(saleId: string): Promise<CheckoutAttemptRecord | null> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, (record) => ({
      ...record,
      state: "unknown",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
    }));
  }

  /** The server confirmed this sale id is not recorded. The id stays reserved for this scope. */
  markNotRecorded(saleId: string): Promise<CheckoutAttemptRecord | null> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, (record) => ({
      ...record,
      state: "not_recorded",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
      lastCheckedAt: at,
    }));
  }

  /** The server answered but this session may not read sales. The id may only be sent again. */
  markUnverified(saleId: string): Promise<CheckoutAttemptRecord | null> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, (record) => ({
      ...record,
      state: "unverified",
      leaseOwner: null,
      leaseExpiresAt: null,
      updatedAt: at,
      lastCheckedAt: at,
    }));
  }

  /** Record a status check that could not reach a conclusion. */
  markChecked(saleId: string): Promise<CheckoutAttemptRecord | null> {
    const at = new Date(this.now()).toISOString();
    return this.update(saleId, (record) => ({ ...record, lastCheckedAt: at, updatedAt: at }));
  }

  /** The server confirmed the sale is recorded. Only then is the record removed. */
  async complete(saleId: string): Promise<void> {
    const db = await this.open();
    try {
      const tx = this.writeTx(db);
      await tx.objectStore(ATTEMPTS_STORE).delete(saleId);
      await tx.done;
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
