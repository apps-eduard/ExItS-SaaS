import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
} from "@/features/checkout/checkout-recovery-journal";
import { saleMatchesCartLines } from "@/features/checkout/checkout-completion";
import { useCheckoutRecovery } from "@/features/checkout/use-checkout-recovery";

/**
 * B6.1.2 regressions: a verified recorded sale finishes the cart it belongs to, wherever the answer
 * comes from (Check again, reconnect, remount, another tab), and a finished cart can never be sent
 * under a new sale id. Stale references never block a single-window cashier.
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

const scopeKey = "user-a|org-1|br-1";
const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 75,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-a",
};

function recordedSale(saleId: string, lines: Array<{ productId: string; quantity: number }>) {
  return {
    saleId,
    saleNumber: "S-1",
    total: 75,
    lines: lines.map((line, index) => ({ ...line, lineNumber: index + 1 })),
  } as never as PosSaleDto;
}

function notFound() {
  return new PosApiError(404, { title: "Not found", errorCode: "pos.sale.not_found" } as never);
}

describe("cart sale links", () => {
  it("an unchanged cart owns the sale it was sent under", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-1", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    expect(result.current.ownsSale("sale-1", "cash")).toBe(true);
    // Different checkout terms (another customer or payment method) are another transaction.
    expect(result.current.ownsSale("sale-1", "cash|customer-ben")).toBe(false);
    // Terms are not compared once checkout is gone (`null`): only the cart is.
    expect(result.current.ownsSale("sale-1", null)).toBe(true);
  });

  it("an edited cart, a rebuilt identical cart and another scope do not own it", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-1", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    act(() => result.current.addProduct(product("coke", 25)));
    expect(result.current.ownsSale("sale-1", "cash")).toBe(false);
    expect(result.current.saleLink("sale-1")).not.toBeNull();

    act(() => result.current.clear());
    act(() => result.current.addProduct(product("coke", 25)));
    expect(result.current.ownsSale("sale-1", "cash")).toBe(false);
    expect(result.current.saleLink("sale-1")).toBeNull();

    act(() =>
      result.current.noteSaleSent("sale-2", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    act(() => result.current.bindScope("user-b|org-1|br-1"));
    expect(result.current.ownsSale("sale-2", "cash")).toBe(false);
  });

  it("a reserved id first used by another cart is never owned", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-x", result.current.identity(), {
        terms: "cash",
        inherited: true,
        quotationId: null,
      }),
    );
    expect(result.current.ownsSale("sale-x", "cash")).toBe(false);
  });

  it("a sale that may be this cart's blocks it until the cashier confirms a separate sale", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() => result.current.flagRecordedSale(recordedSale("sale-1", []), scopeKey));
    expect(result.current.saleNeedingConfirmation()?.saleId).toBe("sale-1");
    act(() => result.current.acknowledgeSale("sale-1"));
    expect(result.current.saleNeedingConfirmation()).toBeNull();
  });

  it("an unresolved sale is checked and reused only in the account, organization and branch it was sent from", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-1", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    expect(result.current.unresolvedSaleId()).toBe("sale-1");
    act(() => result.current.flagRecordedSale(recordedSale("sale-1", []), scopeKey));
    for (const other of ["user-b|org-1|br-1", "user-a|org-2|br-1", "user-a|org-1|br-2"]) {
      act(() => result.current.bindScope(other));
      expect(result.current.unresolvedSaleId()).toBeNull();
      expect(result.current.reservedSaleId()).toBeNull();
      expect(result.current.saleNeedingConfirmation()).toBeNull();
      expect(result.current.saleLink("sale-1")).toBeNull();
    }
    act(() => result.current.bindScope(scopeKey));
    expect(result.current.saleNeedingConfirmation()?.saleId).toBe("sale-1");
  });

  it("a sale confirmed absent stays reserved for this cart and is no longer looked up", () => {
    const { result } = renderHook(() => useSessionCart(), { wrapper: cartWrapper });
    act(() => result.current.bindScope(scopeKey));
    act(() => result.current.addProduct(product("coke", 25)));
    act(() =>
      result.current.noteSaleSent("sale-1", result.current.identity(), {
        terms: "cash",
        inherited: false,
        quotationId: null,
      }),
    );
    act(() => result.current.noteSaleNotRecorded("sale-1", scopeKey));
    expect(result.current.unresolvedSaleId()).toBeNull();
    expect(result.current.reservedSaleId()).toBe("sale-1");
  });
});

describe("recorded sale and cart lines", () => {
  it("matches the same products and quantities, in any order", () => {
    const lines = [
      { productId: "coke", quantity: 3, multiplierToBase: 1 },
      { productId: "chips", quantity: 1, multiplierToBase: 1 },
    ];
    expect(
      saleMatchesCartLines(
        recordedSale("s", [
          { productId: "chips", quantity: 1 },
          { productId: "coke", quantity: 3 },
        ]),
        lines,
      ),
    ).toBe(true);
    expect(saleMatchesCartLines(recordedSale("s", [{ productId: "coke", quantity: 3 }]), lines)).toBe(
      false,
    );
    expect(
      saleMatchesCartLines(
        recordedSale("s", [
          { productId: "coke", quantity: 2 },
          { productId: "chips", quantity: 1 },
        ]),
        lines,
      ),
    ).toBe(false);
  });
});

describe("recovery hook hands every recorded sale to one completion path", () => {
  let journal: CheckoutRecoveryJournal;
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory();
    journal = new CheckoutRecoveryJournal({ tabId: "tab-a", locks: null });
  });
  afterEach(() => journal.close());

  it("after a recorded answer no stale reference remains (single window is never 'another window')", async () => {
    await journal.claim(scope, summary, "sale-1");
    await journal.markUnknown("sale-1");
    const lookup = (id: string) => Promise.resolve(recordedSale(id, []));
    const { result } = renderHook(() =>
      useCheckoutRecovery({ scope, online: true, lookup, journal }),
    );
    await waitFor(() => expect(result.current.view.status).toBe("recorded"));
    expect(result.current.observedSaleId()).toBeNull();
  });

  it("Check again passes the recorded sale to the page's completion", async () => {
    await journal.claim(scope, summary, "sale-1");
    await journal.markUnknown("sale-1");
    let reachable = false;
    const lookup = (id: string) =>
      reachable ? Promise.resolve(recordedSale(id, [])) : Promise.reject(new TypeError("Failed to fetch"));
    const recorded = vi.fn(async () => undefined);
    const { result } = renderHook(() =>
      useCheckoutRecovery({
        scope,
        online: true,
        lookup,
        journal,
        settlement: { pendingSaleId: () => null, recorded, notRecorded: () => undefined },
      }),
    );
    await waitFor(() => expect(result.current.view.status).toBe("unknown"));
    reachable = true;
    await act(async () => {
      await result.current.checkNow();
    });
    expect(recorded).toHaveBeenCalledTimes(1);
    expect(recorded).toHaveBeenCalledWith("sale-1", expect.objectContaining({ saleId: "sale-1" }), scope);
    expect(result.current.observedSaleId()).toBeNull();
  });

  it("the cart's own sale is checked even after another tab removed the journal record", async () => {
    const lookup = vi.fn((id: string) => Promise.resolve(recordedSale(id, [])));
    const recorded = vi.fn(async () => undefined);
    renderHook(() =>
      useCheckoutRecovery({
        scope,
        online: true,
        lookup,
        journal,
        settlement: { pendingSaleId: () => "sale-own", recorded, notRecorded: () => undefined },
      }),
    );
    await waitFor(() => expect(recorded).toHaveBeenCalledTimes(1));
    expect(lookup).toHaveBeenCalledWith("sale-own");
    expect(recorded).toHaveBeenCalledWith(
      "sale-own",
      expect.objectContaining({ saleId: "sale-own" }),
      scope,
    );
  });

  it("the cart's own sale confirmed absent is reported, and stays reserved", async () => {
    const notRecorded = vi.fn();
    renderHook(() =>
      useCheckoutRecovery({
        scope,
        online: true,
        lookup: () => Promise.reject(notFound()),
        journal,
        settlement: { pendingSaleId: () => "sale-own", recorded: async () => undefined, notRecorded },
      }),
    );
    await waitFor(() => expect(notRecorded).toHaveBeenCalledWith("sale-own", scope));
  });

  it("forget clears a reference the page has settled itself", async () => {
    await journal.claim(scope, summary, "sale-1");
    await journal.markUnknown("sale-1");
    const { result } = renderHook(() =>
      useCheckoutRecovery({
        scope,
        online: true,
        lookup: () => Promise.reject(new TypeError("Failed to fetch")),
        journal,
      }),
    );
    await waitFor(() => expect(result.current.observedSaleId()).toBe("sale-1"));
    act(() => result.current.forget("sale-1"));
    expect(result.current.observedSaleId()).toBeNull();
  });
});
