import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCheckoutIntentFingerprint,
  ensureCheckoutClientOrderId,
  isUncertainPlaceFailure,
  markCheckoutPlaceIntentStatus,
  readCheckoutPlaceIntent,
} from "@/features/customer-ordering/checkout-place-intent";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    key: (index: number) => [...map.keys()][index] ?? null,
  };
}

describe("checkout place intent", () => {
  const orgId = "05462d10-3e2e-4994-ab91-d8193df25af1";
  let storage: Storage;

  beforeEach(() => {
    storage = memoryStorage();
    vi.stubGlobal("crypto", {
      randomUUID: () => "11111111-1111-4111-8111-111111111111",
    });
  });

  it("reuses the same clientOrderId for the same fingerprint", () => {
    const fingerprint = buildCheckoutIntentFingerprint({
      sellerOrganizationId: orgId,
      fulfillmentType: "Pickup",
      fulfillmentBranchId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      paymentMethod: "Cash",
      lines: [{ productId: "p1", quantity: 2 }],
      preferredFulfillmentDate: null,
      preferredFulfillmentPeriod: null,
      delivery: null,
    });
    const first = ensureCheckoutClientOrderId({
      sellerOrganizationId: orgId,
      intentFingerprint: fingerprint,
      storage,
    });
    const second = ensureCheckoutClientOrderId({
      sellerOrganizationId: orgId,
      intentFingerprint: fingerprint,
      storage,
    });
    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.clientOrderId).toBe(first.clientOrderId);
    expect(second.reused).toBe(true);
  });

  it("rotates clientOrderId when the intent fingerprint changes", () => {
    const firstFp = buildCheckoutIntentFingerprint({
      sellerOrganizationId: orgId,
      fulfillmentType: "Pickup",
      fulfillmentBranchId: "b1",
      paymentMethod: "Cash",
      lines: [{ productId: "p1", quantity: 1 }],
      preferredFulfillmentDate: null,
      preferredFulfillmentPeriod: null,
      delivery: null,
    });
    ensureCheckoutClientOrderId({
      sellerOrganizationId: orgId,
      intentFingerprint: firstFp,
      storage,
    });
    vi.stubGlobal("crypto", {
      randomUUID: () => "22222222-2222-4222-8222-222222222222",
    });
    const secondFp = buildCheckoutIntentFingerprint({
      sellerOrganizationId: orgId,
      fulfillmentType: "Pickup",
      fulfillmentBranchId: "b1",
      paymentMethod: "Cash",
      lines: [{ productId: "p1", quantity: 2 }],
      preferredFulfillmentDate: null,
      preferredFulfillmentPeriod: null,
      delivery: null,
    });
    const next = ensureCheckoutClientOrderId({
      sellerOrganizationId: orgId,
      intentFingerprint: secondFp,
      storage,
    });
    expect(next.ok).toBe(true);
    if (!next.ok) return;
    expect(next.clientOrderId).toBe("22222222-2222-4222-8222-222222222222");
    expect(next.reused).toBe(false);
  });

  it("clears intent on confirmed and marks uncertain network failures", () => {
    const fingerprint = "fp";
    ensureCheckoutClientOrderId({
      sellerOrganizationId: orgId,
      intentFingerprint: fingerprint,
      storage,
    });
    markCheckoutPlaceIntentStatus(orgId, "uncertain", storage);
    expect(readCheckoutPlaceIntent(orgId, storage)?.status).toBe("uncertain");
    markCheckoutPlaceIntentStatus(orgId, "confirmed", storage);
    expect(readCheckoutPlaceIntent(orgId, storage)).toBeNull();
    expect(isUncertainPlaceFailure(new TypeError("Failed to fetch"))).toBe(true);
    expect(isUncertainPlaceFailure({ status: 500 })).toBe(true);
    expect(isUncertainPlaceFailure({ status: 409 })).toBe(false);
  });
});
