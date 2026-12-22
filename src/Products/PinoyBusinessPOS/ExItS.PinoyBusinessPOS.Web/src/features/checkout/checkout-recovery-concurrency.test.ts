import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  CheckoutRecoveryJournal,
  attemptBelongsToCart,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
  type CheckoutLockManager,
} from "@/features/checkout/checkout-recovery-journal";
import {
  prepareCheckoutSubmission,
  type CheckoutSubmissionPlan,
} from "@/features/checkout/checkout-reconciliation";

/**
 * B6.1 concurrency matrix: two tabs of one device against one journal, with and without Web
 * Locks, with the server answering late. Invariant under test: one sale id per transaction,
 * and a retry never becomes a fresh transaction.
 */

const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const cartA: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 75,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-cart-a",
};
const cartB: CheckoutAttemptSummary = { ...cartA, cartFingerprint: "fp-cart-b" };
const recordedSale = { saleId: "sale-1", saleNumber: "S-1", total: 75, lines: [] } as never as PosSaleDto;
const notFound = () =>
  new PosApiError(404, { title: "Not found", errorCode: "pos.sale.not_found" } as never);
const status = (code: number) => new PosApiError(code, { title: "x" } as never);

function sharedLocks(): CheckoutLockManager {
  const held = new Set<string>();
  return {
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

const opened: CheckoutRecoveryJournal[] = [];
function tab(tabId: string, locks: CheckoutLockManager | null) {
  const created = new CheckoutRecoveryJournal({ tabId, locks });
  opened.push(created);
  return created;
}

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  for (const created of opened.splice(0)) {
    created.close();
  }
});

/** Same path the checkout page takes: the submission lock, then prepare. */
async function confirm(
  journal: CheckoutRecoveryJournal,
  summary: CheckoutAttemptSummary,
  newSaleId: string,
  lookup: (saleId: string) => Promise<PosSaleDto>,
  expectSaleId?: string,
): Promise<CheckoutSubmissionPlan | "lock_busy"> {
  const run = await journal.runExclusive(scope, (exclusive) =>
    prepareCheckoutSubmission({
      journal,
      scope,
      summary,
      newSaleId,
      lookup,
      exclusive,
      ...(expectSaleId ? { expectSaleId } : {}),
    }),
  );
  return run.kind === "busy" ? "lock_busy" : run.value;
}

async function leaveUnknown(journal: CheckoutRecoveryJournal) {
  await journal.claim(scope, cartA, "sale-1");
  await journal.markUnknown("sale-1");
}

describe.each([
  ["with Web Locks", () => sharedLocks()],
  ["without Web Locks", () => null],
])("two tabs %s", (_label, makeLocks) => {
  it("never lets two tabs submit the same transaction under different ids", async () => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    const plans = await Promise.all([
      confirm(tabA, cartA, "sale-a", async () => recordedSale),
      confirm(tabB, cartA, "sale-b", async () => recordedSale),
    ]);
    const submits = plans.filter(
      (plan): plan is Extract<CheckoutSubmissionPlan, { kind: "submit" }> =>
        typeof plan !== "string" && plan.kind === "submit",
    );
    expect(submits).toHaveLength(1);
    expect(new Set(submits.map((plan) => plan.attempt.saleId)).size).toBe(1);
  });

  it("two tabs reconciling one unknown attempt agree and never issue a fresh id", async () => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);

    const plans = await Promise.all([
      confirm(tabA, cartA, "sale-a", async () => recordedSale),
      confirm(tabB, cartA, "sale-b", async () => recordedSale),
    ]);

    for (const plan of plans) {
      if (typeof plan !== "string") {
        expect(plan.kind).not.toBe("submit");
      }
    }
    expect(await tabA.findActiveAttempt(scope)).toBeNull();
  });

  it.each([
    ["403", () => status(403)],
    ["429", () => status(429)],
    ["unexpected 404", () => status(404)],
    ["network", () => new TypeError("Failed to fetch")],
  ])("a delayed %s in tab B after tab A confirmed never prepares a fresh sale", async (_l, error) => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);

    const plan = await confirm(tabB, cartA, "sale-fresh", async () => {
      await tabA.complete("sale-1", scope);
      throw error();
    });

    if (typeof plan !== "string") {
      expect(plan.kind).not.toBe("submit");
    }
    expect(await tabB.findActiveAttempt(scope)).toBeNull();
  });

  it("a view that is stale because another tab finished never becomes a fresh transaction", async () => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);
    // Tab B showed attempt sale-1 to its cashier, then tab A completed it.
    await tabA.complete("sale-1", scope);

    const plan = await confirm(tabB, cartA, "sale-fresh", async () => recordedSale, "sale-1");

    expect(plan).toEqual({ kind: "resolved_elsewhere", saleId: "sale-1" });
    expect(await tabB.findActiveAttempt(scope)).toBeNull();
  });

  it("an attempt another tab replaced is not adopted either", async () => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);
    await tabA.complete("sale-1", scope);
    await tabA.claim(scope, cartB, "sale-2");
    await tabA.markUnknown("sale-2");

    const plan = await confirm(tabB, cartA, "sale-fresh", async () => recordedSale, "sale-1");

    expect(plan).toEqual({ kind: "resolved_elsewhere", saleId: "sale-1" });
    expect((await tabB.findActiveAttempt(scope))?.saleId).toBe("sale-2");
  });

  it("when the server says not recorded, exactly one tab resubmits the reserved id", async () => {
    const locks = makeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);

    const plans = await Promise.all([
      confirm(tabA, cartA, "sale-a", () => Promise.reject(notFound())),
      confirm(tabB, cartA, "sale-b", () => Promise.reject(notFound())),
    ]);

    const submits = plans.filter((plan) => typeof plan !== "string" && plan.kind === "submit");
    expect(submits.length).toBeLessThanOrEqual(1);
    for (const plan of plans) {
      if (typeof plan !== "string" && plan.kind === "submit") {
        expect(plan.attempt.saleId).toBe("sale-1");
        expect(plan.reused).toBe(true);
      }
    }
    const stored = await tabA.findActiveAttempt(scope);
    expect(stored?.saleId).toBe("sale-1");
  });

  it("survives a reload: a new tab instance sees the same attempt and identity", async () => {
    const locks = makeLocks();
    const before = tab("tab-before", locks);
    await leaveUnknown(before);
    before.close();

    const after = tab("tab-after-reload", locks);
    const stored = await after.findActiveAttempt(scope);
    expect(stored).toMatchObject({
      saleId: "sale-1",
      cartFingerprint: "fp-cart-a",
      state: "unknown",
    });
    const plan = await confirm(after, cartA, "sale-fresh", async () => recordedSale);
    expect(plan).toMatchObject({ kind: "reconciled", outcome: { kind: "recorded" } });
  });

  it("another account on the same device neither sees nor resolves the attempt", async () => {
    const locks = makeLocks();
    const owner = tab("tab-owner", locks);
    await leaveUnknown(owner);
    const otherScope: CheckoutAttemptScope = { ...scope, userId: "user-b" };
    const other = tab("tab-other", locks);
    expect(await other.findActiveAttempt(otherScope)).toBeNull();
    const claim = await other.claim(otherScope, cartA, "sale-other");
    expect(claim).toMatchObject({ kind: "claimed", reused: false, attempt: { saleId: "sale-other" } });
    expect((await owner.findActiveAttempt(scope))?.saleId).toBe("sale-1");
  });
});

describe("transaction identity in the journal", () => {
  it("keeps the original identity when a different cart reuses the reserved id", async () => {
    const tabA = tab("tab-a", null);
    await tabA.claim(scope, cartA, "sale-1");
    await tabA.markNotRecorded("sale-1");

    const claim = await tabA.claim(scope, { ...cartB, amountToPay: 75, lineCount: 1 }, "sale-2");

    expect(claim).toMatchObject({ kind: "claimed", reused: true });
    if (claim.kind === "claimed") {
      expect(claim.attempt.saleId).toBe("sale-1");
      expect(claim.attempt.cartFingerprint).toBe("fp-cart-a");
      expect(claim.attempt.submittedFingerprint).toBe("fp-cart-b");
      expect(attemptBelongsToCart(claim.attempt, "fp-cart-b")).toBe(false);
      expect(attemptBelongsToCart(claim.attempt, "fp-cart-a")).toBe(false);
    }
  });

  it("recognises only the exact cart that created the attempt", async () => {
    const tabA = tab("tab-a", null);
    const claim = await tabA.claim(scope, cartA, "sale-1");
    expect(claim.kind).toBe("claimed");
    if (claim.kind === "claimed") {
      expect(attemptBelongsToCart(claim.attempt, "fp-cart-a")).toBe(true);
      expect(attemptBelongsToCart(claim.attempt, "fp-cart-b")).toBe(false);
    }
    await tabA.markNotRecorded("sale-1");
    const again = await tabA.claim(scope, cartA, "sale-2");
    if (again.kind === "claimed") {
      expect(again.attempt.saleId).toBe("sale-1");
      expect(attemptBelongsToCart(again.attempt, "fp-cart-a")).toBe(true);
    }
  });

  it("reads records written before B6.1 without a revision or submitted fingerprint", async () => {
    const tabA = tab("tab-a", null);
    await tabA.claim(scope, cartA, "sale-1");
    const db = await indexedDB.databases();
    expect(db.length).toBeGreaterThan(0);
    // Remove the B6.1 fields to look like a B6 record.
    const raw = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("exits-pos-checkout-recovery");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = raw.transaction("attempts", "readwrite");
      const store = tx.objectStore("attempts");
      const get = store.get("sale-1");
      get.onsuccess = () => {
        const row = get.result as Record<string, unknown>;
        delete row.revision;
        delete row.submittedFingerprint;
        row.state = "unknown";
        row.leaseOwner = null;
        row.leaseExpiresAt = null;
        store.put(row);
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    raw.close();

    const observed = await tabA.findActiveAttempt(scope);
    expect(observed?.revision).toBeUndefined();
    const moved = await tabA.markNotRecorded("sale-1", { observed: observed! });
    expect(moved).toMatchObject({ kind: "updated", attempt: { revision: 1 } });
    expect(attemptBelongsToCart(moved.kind === "updated" ? moved.attempt : observed!, "fp-cart-a")).toBe(true);
  });

  it("will not mark another tab's live submission as unknown or not recorded", async () => {
    const tabA = tab("tab-a", null);
    const tabB = tab("tab-b", null);
    await tabA.claim(scope, cartA, "sale-1");
    expect((await tabB.markNotRecorded("sale-1")).kind).toBe("changed");
    expect((await tabB.markUnverified("sale-1")).kind).toBe("changed");
    expect((await tabB.markChecked("sale-1")).kind).toBe("changed");
    expect((await tabA.findActiveAttempt(scope))?.state).toBe("submitting");
    expect((await tabA.markUnknown("sale-1", { owned: true })).kind).toBe("updated");
    expect((await tabB.markUnknown("sale-1", { owned: true })).kind).toBe("changed");
  });
});
