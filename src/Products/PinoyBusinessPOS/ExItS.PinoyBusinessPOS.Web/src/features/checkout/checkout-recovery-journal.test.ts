import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHECKOUT_RECOVERY_LEASE_MS,
  CheckoutRecoveryJournal,
  CheckoutRecoveryUnavailableError,
  checkoutSubmissionLockName,
  computeCartFingerprint,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
  type CheckoutLockManager,
} from "@/features/checkout/checkout-recovery-journal";

const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const otherUser: CheckoutAttemptScope = { ...scope, userId: "user-b" };
const otherOrg: CheckoutAttemptScope = { ...scope, organizationId: "org-2" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 125.5,
  lineCount: 2,
  paymentMethod: "Cash",
  cartFingerprint: "fp-1",
};

function fakeLocks(): CheckoutLockManager & { held: Set<string> } {
  const held = new Set<string>();
  return {
    held,
    async request(name, _options, callback) {
      if (held.has(name)) {
        return callback(null);
      }
      held.add(name);
      try {
        return await callback({ name });
      } finally {
        held.delete(name);
      }
    },
    async query() {
      return { held: [...held].map((name) => ({ name })) };
    },
  };
}

let clock = Date.parse("2026-12-22T08:00:00Z");
const now = () => clock;
const journals: CheckoutRecoveryJournal[] = [];

function journal(tabId: string, options: { locks?: CheckoutLockManager | null } = {}) {
  const created = new CheckoutRecoveryJournal({ now, tabId, locks: options.locks ?? null });
  journals.push(created);
  return created;
}

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  clock = Date.parse("2026-12-22T08:00:00Z");
});

afterEach(() => {
  for (const created of journals.splice(0)) {
    created.close();
  }
  vi.restoreAllMocks();
});

describe("CheckoutRecoveryJournal", () => {
  it("persists the claim before submission with only the minimum metadata", async () => {
    const tab = journal("tab-1");
    const claim = await tab.claim(scope, summary, "sale-1");
    expect(claim).toMatchObject({ kind: "claimed", reused: false });

    const stored = await journal("tab-reloaded").findActiveAttempt(scope);
    expect(stored).toMatchObject({
      saleId: "sale-1",
      state: "submitting",
      leaseOwner: "tab-1",
      amountToPay: 125.5,
      cartFingerprint: "fp-1",
    });
    expect(Object.keys(stored ?? {}).sort()).toEqual(
      [
        "amountToPay",
        "branchId",
        "cartFingerprint",
        "createdAt",
        "lastCheckedAt",
        "leaseExpiresAt",
        "leaseOwner",
        "lineCount",
        "organizationId",
        "paymentMethod",
        "recordVersion",
        "revision",
        "saleId",
        "scopeKey",
        "shiftId",
        "state",
        "submittedFingerprint",
        "updatedAt",
        "userId",
      ].sort(),
    );
  });

  it("refuses a second tab while the first tab's lease is live", async () => {
    await journal("tab-1").claim(scope, summary, "sale-1");
    const second = await journal("tab-2").claim(scope, summary, "sale-2");
    expect(second).toMatchObject({ kind: "busy", attempt: { saleId: "sale-1" } });
  });

  it("treats an expired submitting lease as an unknown outcome, never as free", async () => {
    await journal("tab-1").claim(scope, summary, "sale-1");
    clock += CHECKOUT_RECOVERY_LEASE_MS + 1;
    const next = await journal("tab-2").claim(scope, summary, "sale-2");
    expect(next).toMatchObject({
      kind: "needs_reconciliation",
      attempt: { saleId: "sale-1", state: "unknown", leaseOwner: null },
    });
  });

  it("ignores a dead tab's lease when the caller holds the submission lock", async () => {
    await journal("tab-1").claim(scope, summary, "sale-1");
    const next = await journal("tab-2").claim(scope, summary, "sale-2", { exclusive: true });
    expect(next).toMatchObject({ kind: "needs_reconciliation", attempt: { state: "unknown" } });
  });

  it("keeps the sale id reserved after the server confirms it was not recorded", async () => {
    const tab = journal("tab-1");
    await tab.claim(scope, summary, "sale-1");
    await tab.markNotRecorded("sale-1");
    const retry = await tab.claim(scope, { ...summary, amountToPay: 99 }, "sale-2");
    expect(retry).toMatchObject({ kind: "claimed", reused: true, attempt: { saleId: "sale-1" } });
  });

  it("keeps an unverified sale id reserved for resubmission", async () => {
    const tab = journal("tab-1");
    await tab.claim(scope, summary, "sale-1");
    await tab.markUnverified("sale-1");
    const retry = await tab.claim(scope, summary, "sale-2");
    expect(retry).toMatchObject({ kind: "claimed", reused: true, attempt: { saleId: "sale-1" } });
  });

  it("requires reconciliation while an outcome is unknown", async () => {
    const tab = journal("tab-1");
    await tab.claim(scope, summary, "sale-1");
    await tab.markUnknown("sale-1");
    const retry = await tab.claim(scope, summary, "sale-2");
    expect(retry).toMatchObject({ kind: "needs_reconciliation", attempt: { saleId: "sale-1" } });
  });

  it("issues a fresh sale id only after the attempt is completed", async () => {
    const tab = journal("tab-1");
    await tab.claim(scope, summary, "sale-1");
    await tab.complete("sale-1", scope);
    expect(await tab.findActiveAttempt(scope)).toBeNull();
    const next = await tab.claim(scope, summary, "sale-2");
    expect(next).toMatchObject({ kind: "claimed", reused: false, attempt: { saleId: "sale-2" } });
  });

  it("keeps unresolved attempts across sign-out without exposing them to other accounts", async () => {
    const tab = journal("tab-1");
    await tab.claim(scope, summary, "sale-1");
    await tab.markUnknown("sale-1");

    // Sign-out does not touch the journal; a new session on the same device opens it again.
    const afterSignOut = journal("tab-after-sign-out");
    expect(await afterSignOut.findActiveAttempt(otherUser)).toBeNull();
    expect(await afterSignOut.findActiveAttempt(otherOrg)).toBeNull();
    const otherClaim = await afterSignOut.claim(otherUser, summary, "sale-9");
    expect(otherClaim).toMatchObject({ kind: "claimed", reused: false });
    expect(await afterSignOut.findActiveAttempt(scope)).toMatchObject({
      saleId: "sale-1",
      state: "unknown",
    });
  });

  it("fails closed when IndexedDB is unavailable", async () => {
    const tab = new CheckoutRecoveryJournal({ available: false, locks: null });
    await expect(tab.claim(scope, summary, "sale-1")).rejects.toMatchObject({
      reason: "unsupported",
    });
  });

  it("reports quota exhaustion as a distinct unavailable reason", async () => {
    const tab = journal("tab-1");
    await tab.findActiveAttempt(scope);
    vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    const failure = await tab.claim(scope, summary, "sale-1").catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(CheckoutRecoveryUnavailableError);
    expect((failure as CheckoutRecoveryUnavailableError).reason).toBe("quota_exceeded");
  });

  it("leaves no claim behind when a write is interrupted", async () => {
    const tab = journal("tab-1");
    await tab.findActiveAttempt(scope);
    const put = vi.spyOn(IDBObjectStore.prototype, "put").mockImplementationOnce(() => {
      throw new DOMException("Interrupted", "AbortError");
    });
    await expect(tab.claim(scope, summary, "sale-1")).rejects.toMatchObject({
      reason: "write_failed",
    });
    put.mockRestore();
    expect(await journal("tab-2").findActiveAttempt(scope)).toBeNull();
  });
});

describe("CheckoutRecoveryJournal submission lock", () => {
  it("allows one submission per scope across tabs and releases the lock afterwards", async () => {
    const locks = fakeLocks();
    const first = journal("tab-1", { locks });
    const second = journal("tab-2", { locks });
    let release!: () => void;
    const holding = first.runExclusive(scope, async (exclusive) => {
      expect(exclusive).toBe(true);
      expect(await second.isSubmissionLockHeld(scope)).toBe(true);
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return "done";
    });
    await vi.waitFor(() => expect(locks.held.has(checkoutSubmissionLockName(scope))).toBe(true));

    await expect(second.runExclusive(scope, async () => "second")).resolves.toEqual({
      kind: "busy",
    });
    await expect(second.runExclusive(otherUser, async () => "other")).resolves.toEqual({
      kind: "ran",
      value: "other",
    });

    release();
    await expect(holding).resolves.toEqual({ kind: "ran", value: "done" });
    expect(await second.isSubmissionLockHeld(scope)).toBe(false);
  });

  it("falls back to the stored lease without Web Locks", async () => {
    const tab = journal("tab-1", { locks: null });
    await expect(tab.isSubmissionLockHeld(scope)).resolves.toBeNull();
    await expect(tab.runExclusive(scope, async (exclusive) => exclusive)).resolves.toEqual({
      kind: "ran",
      value: false,
    });
  });
});

describe("computeCartFingerprint", () => {
  it("is stable for the same cart and amount and changes with either", async () => {
    const a = await computeCartFingerprint('[{"productId":"p1","quantity":1}]', 10);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await computeCartFingerprint('[{"productId":"p1","quantity":1}]', 10)).toBe(a);
    expect(await computeCartFingerprint('[{"productId":"p1","quantity":2}]', 10)).not.toBe(a);
    expect(await computeCartFingerprint('[{"productId":"p1","quantity":1}]', 11)).not.toBe(a);
  });
});
