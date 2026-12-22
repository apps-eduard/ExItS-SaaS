import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
  type CheckoutLockManager,
} from "@/features/checkout/checkout-recovery-journal";
import {
  lookupCheckoutSale,
  prepareCheckoutSubmission,
} from "@/features/checkout/checkout-reconciliation";

/**
 * B6.1 regression tests. Each one reproduces a defect an independent review found in the B6
 * checkout recovery logic: a cart with the same total and line count mistaken for an earlier sale,
 * a retry that became a fresh transaction after another tab resolved the attempt, and a status
 * check that never asked the server.
 */

const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 60,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-cart-a",
};
const recordedSale = { saleId: "sale-1", saleNumber: "S-1", total: 60, lines: [] } as never as PosSaleDto;

const forbidden = () => new PosApiError(403, { title: "Forbidden" } as never);
const throttled = () => new PosApiError(429, { title: "Too many requests" } as never);
const notFound = () =>
  new PosApiError(404, { title: "Not found", errorCode: "pos.sale.not_found" } as never);

function fakeLocks(): CheckoutLockManager {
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

const journals: CheckoutRecoveryJournal[] = [];
function tab(tabId: string, locks: CheckoutLockManager | null = null) {
  const created = new CheckoutRecoveryJournal({ tabId, locks });
  journals.push(created);
  return created;
}

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => {
  for (const created of journals.splice(0)) {
    created.close();
  }
});

async function leaveUnknown(journal: CheckoutRecoveryJournal) {
  await journal.claim(scope, summary, "sale-1");
  await journal.markUnknown("sale-1");
}

describe("B6.1 defect 2: a retry never becomes a fresh transaction", () => {
  it.each([
    ["403", forbidden],
    ["429", throttled],
  ])("tab B receives a delayed %s after tab A confirmed the sale", async (_label, error) => {
    const tabA = tab("tab-a");
    const tabB = tab("tab-b");
    await leaveUnknown(tabA);

    const plan = await prepareCheckoutSubmission({
      journal: tabB,
      scope,
      summary,
      newSaleId: "sale-2",
      // Tab A confirms the recorded sale and removes the journal entry while this lookup is in
      // flight; the lookup itself then fails.
      lookup: async () => {
        await tabA.complete("sale-1", scope);
        throw error();
      },
    });

    expect(plan.kind).not.toBe("submit");
    // No fresh sale id was written by the stale reconciliation.
    expect(await tabB.findActiveAttempt(scope)).toBeNull();
  });

  it("a stale reconciliation cannot overwrite a sale another tab is submitting", async () => {
    const tabA = tab("tab-a");
    const tabB = tab("tab-b");
    await leaveUnknown(tabA);
    const observed = await tabA.findActiveAttempt(scope);

    // Tab B reconciles, learns the id is unrecorded and starts submitting it.
    await tabB.markNotRecorded("sale-1");
    const claim = await tabB.claim(scope, summary, "sale-2");
    expect(claim).toMatchObject({ kind: "claimed", attempt: { saleId: "sale-1" } });

    // Tab A applies an answer it obtained before tab B's claim.
    const stale = await tabA.markNotRecorded("sale-1", observed ? { observed } : {});
    expect(stale.kind).toBe("changed");

    const stored = await tabB.findActiveAttempt(scope);
    expect(stored).toMatchObject({ state: "submitting", leaseOwner: "tab-b" });
  });

  it("tab B without Web Locks also refuses to claim over tab A's live lease", async () => {
    const tabA = tab("tab-a");
    const tabB = tab("tab-b");
    await tabA.claim(scope, summary, "sale-1");
    const claim = await tabB.claim(scope, summary, "sale-2");
    expect(claim.kind).toBe("busy");
  });

  it("holds under real Web Lock semantics too", async () => {
    const locks = fakeLocks();
    const tabA = tab("tab-a", locks);
    const tabB = tab("tab-b", locks);
    await leaveUnknown(tabA);

    const plan = await tabB.runExclusive(scope, (exclusive) =>
      prepareCheckoutSubmission({
        journal: tabB,
        scope,
        summary,
        newSaleId: "sale-2",
        exclusive,
        lookup: async () => {
          await tabA.complete("sale-1", scope);
          throw forbidden();
        },
      }),
    );

    expect(plan.kind).toBe("ran");
    if (plan.kind === "ran") {
      expect(plan.value.kind).not.toBe("submit");
    }
    expect(await tabB.findActiveAttempt(scope)).toBeNull();
  });
});

describe("B6.1 defect 3: lookup outcomes", () => {
  it("a throttled lookup (429) is not proof of anything and is not a permission problem", async () => {
    await expect(
      lookupCheckoutSale(() => Promise.reject(throttled()), "sale-1"),
    ).resolves.toMatchObject({ kind: "unreachable" });
  });

  it("an expired session (401) and a forbidden session (403) cannot verify", async () => {
    await expect(
      lookupCheckoutSale(
        () => Promise.reject(new PosApiError(401, { title: "Unauthorized" } as never)),
        "sale-1",
      ),
    ).resolves.toMatchObject({ kind: "cannot_verify", status: 401 });
    await expect(
      lookupCheckoutSale(() => Promise.reject(forbidden()), "sale-1"),
    ).resolves.toMatchObject({ kind: "cannot_verify", status: 403 });
  });

  it("an authoritative not-found is the only proof of absence", async () => {
    await expect(lookupCheckoutSale(() => Promise.reject(notFound()), "s")).resolves.toEqual({
      kind: "not_recorded",
    });
    await expect(
      lookupCheckoutSale(
        () => Promise.reject(new PosApiError(404, { title: "Route" } as never)),
        "s",
      ),
    ).resolves.toMatchObject({ kind: "cannot_verify", status: 404 });
  });

  it("recorded wins and server failures stay unreachable", async () => {
    await expect(lookupCheckoutSale(async () => recordedSale, "sale-1")).resolves.toMatchObject({
      kind: "recorded",
    });
    for (const status of [408, 500, 502, 503, 504]) {
      await expect(
        lookupCheckoutSale(() => Promise.reject(new PosApiError(status, { title: "x" } as never)), "s"),
      ).resolves.toMatchObject({ kind: "unreachable" });
    }
  });
});
