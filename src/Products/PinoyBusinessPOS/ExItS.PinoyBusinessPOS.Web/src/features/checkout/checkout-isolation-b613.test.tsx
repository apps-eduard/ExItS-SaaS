import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
} from "@/features/checkout/checkout-recovery-journal";
import { useCheckoutRecovery } from "@/features/checkout/use-checkout-recovery";

/**
 * B6.1.3 regressions: a recovery answer belongs to the cashier, organization and branch that asked
 * for it, and a cart held for the cashier's decision stays held until the cashier decides.
 */

const product = (id: string, price: number): PosCatalogProductDto => ({
  productId: id,
  organizationId: "11111111-1111-1111-1111-111111111111",
  name: id,
  unitOfMeasure: "Piece",
  sellingMode: "PerItem",
  sellingPrice: price,
  status: "Active",
  createdAtUtc: "2026-01-01T00:00:00Z",
  updatedAtUtc: "2026-01-01T00:00:00Z",
});

const cartWrapper = ({ children }: { children: ReactNode }) => (
  <SessionCartProvider>{children}</SessionCartProvider>
);

const scopeA: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const scopeB: CheckoutAttemptScope = { userId: "user-b", organizationId: "org-1", branchId: "br-1" };
const keyOf = (scope: CheckoutAttemptScope) =>
  `${scope.userId}|${scope.organizationId}|${scope.branchId}`;
const otherScopes = ["user-b|org-1|br-1", "user-a|org-2|br-1", "user-a|org-1|br-2"];

const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 75,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-a",
};

function recordedSale(saleId: string) {
  return {
    saleId,
    saleNumber: "S-A1",
    total: 75,
    lines: [{ productId: "coke", quantity: 3, lineNumber: 1 }],
  } as never as PosSaleDto;
}

/** Stable across renders, as the page's memoized lookup is. */
const lookupRecorded = (saleId: string) => Promise.resolve(recordedSale(saleId));

describe("a recorded sale learned for one scope never touches another scope's cart", () => {
  it("is not held against another cashier's, organization's or branch's identical cart", () => {
    for (const other of otherScopes) {
      const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
      act(() => result.current.bindScope(other));
      act(() => result.current.addProduct(product("coke", 25), 3));
      act(() => result.current.flagRecordedSale(recordedSale("sale-a"), keyOf(scopeA)));
      expect(result.current.saleNeedingConfirmation()).toBeNull();
      expect(result.current.saleLink("sale-a")).toBeNull();
    }
  });

  it("is held against the identical cart of the scope that learned it", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(keyOf(scopeA)));
    act(() => result.current.addProduct(product("coke", 25), 3));
    act(() => result.current.flagRecordedSale(recordedSale("sale-a"), keyOf(scopeA)));
    expect(result.current.saleNeedingConfirmation()?.saleId).toBe("sale-a");
  });

  it("a 'not recorded' answer for another scope's sale leaves this scope's links alone", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(keyOf(scopeA)));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-a", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    act(() => result.current.noteSaleNotRecorded("sale-a", keyOf(scopeB)));
    expect(result.current.unresolvedSaleId()).toBe("sale-a");
    act(() => result.current.noteSaleNotRecorded("sale-a", keyOf(scopeA)));
    expect(result.current.unresolvedSaleId()).toBeNull();
    expect(result.current.reservedSaleId()).toBe("sale-a");
  });
});

describe("recovery hook binds every answer to the scope it was asked for", () => {
  let journal: CheckoutRecoveryJournal;
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory();
    journal = new CheckoutRecoveryJournal({ tabId: "tab-a", locks: null });
  });
  afterEach(() => journal.close());

  it("hands a recorded sale to the page together with the scope that asked", async () => {
    await journal.claim(scopeA, summary, "sale-a");
    await journal.markUnknown("sale-a");
    const recorded = vi.fn(async () => "finished" as const);
    renderHook(() =>
      useCheckoutRecovery({
        scope: scopeA,
        online: true,
        lookup: lookupRecorded,
        journal,
        settlement: { pendingSaleId: () => null, recorded, notRecorded: () => undefined },
      }),
    );
    await waitFor(() => expect(recorded).toHaveBeenCalledTimes(1));
    expect(recorded).toHaveBeenCalledWith(
      "sale-a",
      expect.objectContaining({ saleId: "sale-a" }),
      scopeA,
    );
  });

  it("an answer that arrives after another cashier took over reaches neither the page nor the view", async () => {
    await journal.claim(scopeA, summary, "sale-a");
    await journal.markUnknown("sale-a");
    let answer: (sale: PosSaleDto) => void = () => undefined;
    const lookup = vi.fn(
      (id: string) =>
        new Promise<PosSaleDto>((resolve) => {
          if (id === "sale-a") {
            answer = resolve;
          }
        }),
    );
    const recorded = vi.fn(async () => "finished" as const);
    const { result, rerender } = renderHook(
      ({ scope }: { scope: CheckoutAttemptScope }) =>
        useCheckoutRecovery({
          scope,
          online: true,
          lookup,
          journal,
          settlement: { pendingSaleId: () => null, recorded, notRecorded: () => undefined },
        }),
      { initialProps: { scope: scopeA } },
    );
    await waitFor(() => expect(lookup).toHaveBeenCalledWith("sale-a"));
    rerender({ scope: scopeB });
    await act(async () => {
      answer(recordedSale("sale-a"));
      await Promise.resolve();
    });
    await waitFor(() => expect(result.current.view.status).toBe("none"));
    expect(recorded).not.toHaveBeenCalled();
    expect(await journal.findActiveAttempt(scopeA)).toMatchObject({ saleId: "sale-a" });
  });

  it("leaves the journal record for the page to settle: a held cart keeps it across reloads", async () => {
    await journal.claim(scopeA, summary, "sale-a");
    await journal.markUnknown("sale-a");
    const recorded = vi.fn(async () => "held" as const);
    renderHook(() =>
      useCheckoutRecovery({
        scope: scopeA,
        online: true,
        lookup: lookupRecorded,
        journal,
        settlement: { pendingSaleId: () => null, recorded, notRecorded: () => undefined },
      }),
    );
    await waitFor(() => expect(recorded).toHaveBeenCalledTimes(1));
    expect(await journal.findActiveAttempt(scopeA)).toMatchObject({
      saleId: "sale-a",
      state: "unknown",
    });
  });
});
