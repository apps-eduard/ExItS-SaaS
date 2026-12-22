import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, render, renderHook, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { en } from "@/i18n/locales/en";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptRecord,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
} from "@/features/checkout/checkout-recovery-journal";
import {
  useCheckoutRecovery,
  type CheckoutRecoveryView,
} from "@/features/checkout/use-checkout-recovery";
import { CheckoutRecoveryNotice } from "@/features/checkout/CheckoutRecoveryNotice";

/**
 * B6.1.1 regressions: journal completion is scoped, a slow lookup for an earlier account never
 * reaches the current account's view, and no recovery message claims a payment outcome the
 * server has not confirmed.
 */

const scopeA: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const scopeB: CheckoutAttemptScope = { userId: "user-b", organizationId: "org-1", branchId: "br-1" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 75,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-a",
};
const sale = { saleId: "sale-a", saleNumber: "S-1", total: 75, lines: [] } as never as PosSaleDto;

let journal: CheckoutRecoveryJournal;
let other: CheckoutRecoveryJournal;

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  journal = new CheckoutRecoveryJournal({ tabId: "tab-a", locks: null });
  other = new CheckoutRecoveryJournal({ tabId: "tab-b", locks: null });
});
afterEach(() => {
  journal.close();
  other.close();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("journal completion is scoped", () => {
  it("does not remove another scope's record", async () => {
    await other.claim(scopeA, summary, "sale-a");
    await other.markUnknown("sale-a");
    await journal.complete("sale-a", scopeB);
    expect(await journal.findActiveAttempt(scopeA)).toMatchObject({ saleId: "sale-a" });
  });

  it("does not remove a newer revision than the one its caller read", async () => {
    await other.claim(scopeA, summary, "sale-a");
    const read = await other.markUnknown("sale-a");
    if (read.kind !== "updated") throw new Error("expected an update");
    await other.markNotRecorded("sale-a", { observed: read.attempt });
    const newer = await other.claim(scopeA, { ...summary, cartFingerprint: "fp-b" }, "sale-new");
    expect(newer).toMatchObject({ kind: "claimed", reused: true });

    const result = await journal.complete("sale-a", scopeA, { observed: read.attempt });
    expect(result.kind).toBe("changed");
    expect(await journal.findActiveAttempt(scopeA)).toMatchObject({
      saleId: "sale-a",
      state: "submitting",
      submittedFingerprint: "fp-b",
    });
  });

  it("does not remove a submission another tab is sending now", async () => {
    await other.claim(scopeA, summary, "sale-a");
    expect((await journal.complete("sale-a", scopeA)).kind).toBe("changed");
    expect((await journal.complete("sale-a", scopeA, { owned: true })).kind).toBe("changed");
    expect(await journal.findActiveAttempt(scopeA)).toMatchObject({ state: "submitting" });
  });

  it("removes the record in its own scope", async () => {
    await other.claim(scopeA, summary, "sale-a");
    await other.markUnknown("sale-a");
    await journal.complete("sale-a", scopeA);
    expect(await journal.findActiveAttempt(scopeA)).toBeNull();
  });
});

describe("stale account lookups", () => {
  it("a slow lookup for the previous account never changes the current account's view", async () => {
    await other.claim(scopeA, summary, "sale-a");
    await other.markUnknown("sale-a");
    const gate = deferred<PosSaleDto>();
    const lookup = (saleId: string) =>
      saleId === "sale-a" ? gate.promise : Promise.reject(new TypeError("Failed to fetch"));
    const { result, rerender } = renderHook(
      ({ scope }: { scope: CheckoutAttemptScope }) =>
        useCheckoutRecovery({ scope, online: true, lookup, journal }),
      { initialProps: { scope: scopeA } },
    );
    await waitFor(() => expect(result.current.view.status).toBe("checking"));

    rerender({ scope: scopeB });
    await waitFor(() => expect(result.current.view.status).toBe("none"));
    // Account A's attempt is resolved elsewhere, then its slow lookup fails.
    await other.complete("sale-a", scopeA);
    await act(async () => {
      gate.reject(new TypeError("Failed to fetch"));
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(result.current.view).toEqual({ status: "none" });
    expect(result.current.observedSaleId()).toBeNull();
  });

  it("a slow journal read for the previous account never becomes the current reference", async () => {
    await other.claim(scopeA, summary, "sale-a");
    await other.markUnknown("sale-a");
    const slowRead = deferred<void>();
    const reads: string[] = [];
    const wrapped = Object.create(journal) as CheckoutRecoveryJournal;
    wrapped.findActiveAttempt = async (scope: CheckoutAttemptScope) => {
      const found: CheckoutAttemptRecord | null = await journal.findActiveAttempt(scope);
      if (scope.userId === "user-a") {
        await slowRead.promise;
      }
      reads.push(`${scope.userId}:${found?.saleId ?? "none"}`);
      return found;
    };
    const lookup = async () => sale;
    const { result, rerender } = renderHook(
      ({ scope }: { scope: CheckoutAttemptScope }) =>
        useCheckoutRecovery({ scope, online: false, lookup, journal: wrapped }),
      { initialProps: { scope: scopeA } },
    );
    rerender({ scope: scopeB });
    await waitFor(() => expect(reads).toContain("user-b:none"));
    await act(async () => {
      slowRead.resolve();
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    // Account A's read finished last.
    expect(reads).toEqual(["user-b:none", "user-a:sale-a"]);
    expect(result.current.view).toEqual({ status: "none" });
    expect(result.current.observedSaleId()).toBeNull();
  });
});

describe("recovery messages never claim an unconfirmed payment outcome", () => {
  const recoveryKeys = Object.keys(en).filter((key) => key.startsWith("checkout.recovery."));
  const forbidden = /not been charged|has been charged|was charged|not charged|uncharged|\bunpaid\b|\bpaid\b/i;

  it.each(recoveryKeys)("%s makes no charge or payment claim", (key) => {
    expect(en[key as keyof typeof en]).not.toMatch(forbidden);
  });

  const views: CheckoutRecoveryView[] = [
    { status: "unknown", saleId: "abcdef12-0000", reason: "network" },
    { status: "unknown", saleId: "abcdef12-0000", reason: "offline" },
    { status: "unknown", saleId: "abcdef12-0000", reason: "throttled" },
    { status: "unverified", saleId: "abcdef12-0000", reason: "session" },
    { status: "unverified", saleId: "abcdef12-0000", reason: "permission" },
    { status: "unverified", saleId: "abcdef12-0000", reason: "unexpected" },
    { status: "resolved_elsewhere", saleId: "abcdef12-0000" },
  ];

  it.each(views)("an unresolved view ($status, $reason) says the payment status is unknown", (view) => {
    const { container } = render(
      <MemoryRouter>
        <CheckoutRecoveryNotice view={view} onCheckAgain={() => undefined} />
      </MemoryRouter>,
    );
    const text = container.textContent ?? "";
    expect(text).toMatch(/Payment status is unknown/);
    expect(text).not.toMatch(forbidden);
    expect(text).toContain("ABCDEF12");
  });

  it("a recorded earlier sale is described by the server's record only", () => {
    const { container } = render(
      <MemoryRouter>
        <CheckoutRecoveryNotice
          view={{ status: "recorded", saleId: "sale-a", sale }}
          onCheckAgain={() => undefined}
        />
      </MemoryRouter>,
    );
    const text = container.textContent ?? "";
    expect(text).toContain("S-1");
    expect(text).not.toMatch(forbidden);
  });
});
