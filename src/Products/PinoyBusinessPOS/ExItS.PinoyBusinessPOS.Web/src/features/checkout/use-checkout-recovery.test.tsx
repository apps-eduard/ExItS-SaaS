import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import {
  CheckoutRecoveryJournal,
  type CheckoutAttemptScope,
  type CheckoutAttemptSummary,
} from "@/features/checkout/checkout-recovery-journal";
import { useCheckoutRecovery } from "@/features/checkout/use-checkout-recovery";

/** B6.1 defect 3: "Check again" must ask the server, and every answer must be handled. */

const scope: CheckoutAttemptScope = { userId: "user-a", organizationId: "org-1", branchId: "br-1" };
const summary: CheckoutAttemptSummary = {
  shiftId: "shift-1",
  amountToPay: 60,
  lineCount: 1,
  paymentMethod: "Cash",
  cartFingerprint: "fp-cart-a",
};
const recordedSale = { saleId: "sale-1", saleNumber: "S-1", total: 60, lines: [] } as never as PosSaleDto;
const apiError = (status: number, errorCode?: string) =>
  new PosApiError(status, { title: "x", ...(errorCode ? { errorCode } : {}) } as never);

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

async function leave(state: "unknown" | "unverified") {
  await other.claim(scope, summary, "sale-1");
  await (state === "unknown" ? other.markUnknown("sale-1") : other.markUnverified("sale-1"));
}

function mount(lookup: (saleId: string) => Promise<PosSaleDto>, online = true) {
  return renderHook(() => useCheckoutRecovery({ scope, online, lookup, journal }));
}

describe("useCheckoutRecovery", () => {
  it("an unverified attempt is looked up again instead of returning early", async () => {
    await leave("unverified");
    const lookup = vi.fn(async () => recordedSale);
    const { result } = mount(lookup);
    await waitFor(() => expect(result.current.view.status).toBe("recorded"));
    expect(lookup).toHaveBeenCalledWith("sale-1");
    expect(await journal.findActiveAttempt(scope)).toBeNull();
  });

  it("Check again performs a genuine lookup each time", async () => {
    await leave("unverified");
    const lookup = vi.fn().mockRejectedValue(apiError(403));
    const { result } = mount(lookup);
    await waitFor(() => expect(result.current.view.status).toBe("unverified"));
    const before = lookup.mock.calls.length;
    await act(async () => {
      await result.current.checkNow();
    });
    expect(lookup.mock.calls.length).toBe(before + 1);
    expect(await journal.findActiveAttempt(scope)).toMatchObject({ saleId: "sale-1" });
  });

  it("an unverified attempt becomes reusable-by-id only once the server says not recorded", async () => {
    await leave("unverified");
    const lookup = vi.fn().mockRejectedValue(apiError(404, "pos.sale.not_found"));
    const { result } = mount(lookup);
    await waitFor(() => expect(lookup).toHaveBeenCalled());
    await waitFor(() => expect(result.current.view.status).toBe("none"));
    expect(await journal.findActiveAttempt(scope)).toMatchObject({
      saleId: "sale-1",
      state: "not_recorded",
    });
  });

  it.each([
    ["401", apiError(401), "unverified"],
    ["403", apiError(403), "unverified"],
    ["unexpected 404", apiError(404), "unverified"],
    ["408", apiError(408), "unknown"],
    ["429", apiError(429), "unknown"],
    ["500", apiError(500), "unknown"],
    ["503", apiError(503), "unknown"],
    ["network", new TypeError("Failed to fetch"), "unknown"],
  ])("handles %s without losing the sale id", async (_label, failure, expectedView) => {
    await leave("unknown");
    const lookup = vi.fn().mockRejectedValue(failure);
    const { result } = mount(lookup);
    await waitFor(() => expect(result.current.view.status).toBe(expectedView));
    const stored = await journal.findActiveAttempt(scope);
    expect(stored?.saleId).toBe("sale-1");
    expect(stored?.cartFingerprint).toBe("fp-cart-a");
  });

  it("offline shows the stored state without asking the server", async () => {
    await leave("unverified");
    const lookup = vi.fn();
    const { result } = mount(lookup, false);
    await waitFor(() => expect(result.current.view.status).toBe("unverified"));
    expect(lookup).not.toHaveBeenCalled();
  });

  it("a stale answer does not change an attempt another tab already resolved", async () => {
    await leave("unknown");
    const lookup = vi.fn(async () => {
      await other.complete("sale-1", scope);
      throw apiError(403);
    });
    const { result } = mount(lookup);
    await waitFor(() => expect(lookup).toHaveBeenCalled());
    await waitFor(() => expect(result.current.view.status).not.toBe("checking"));
    expect(await journal.findActiveAttempt(scope)).toBeNull();
  });
});
