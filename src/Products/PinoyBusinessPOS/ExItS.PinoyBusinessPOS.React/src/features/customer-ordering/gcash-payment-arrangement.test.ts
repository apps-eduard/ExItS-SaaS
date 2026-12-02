import { describe, expect, it } from "vitest";
import {
  GCASH_PAYMENT_REFERENCE_MAX_LENGTH,
  normalizeGcashPaymentReference,
  resolveGcashDeferredLabelKind,
  validateGcashPaymentReference,
} from "@/features/customer-ordering/gcash-payment-arrangement";

describe("resolveGcashDeferredLabelKind", () => {
  it("uses pay during pickup for pickup", () => {
    expect(resolveGcashDeferredLabelKind("Pickup")).toBe("pay_during_pickup");
  });

  it("does not invent GCash-on-delivery without policy", () => {
    expect(resolveGcashDeferredLabelKind("Delivery")).toBe("pay_after_confirmation");
    expect(resolveGcashDeferredLabelKind("Delivery", {})).toBe("pay_after_confirmation");
  });

  it("offers pay upon delivery only when policy allows GCash on delivery", () => {
    expect(
      resolveGcashDeferredLabelKind("Delivery", { allowGcashOnDelivery: true }),
    ).toBe("pay_upon_delivery");
  });

  it("requires advance confirmation when policy says so", () => {
    expect(
      resolveGcashDeferredLabelKind("Delivery", {
        allowGcashOnDelivery: true,
        requireGcashAdvancePayment: true,
      }),
    ).toBe("pay_after_confirmation");
  });
});

describe("validateGcashPaymentReference", () => {
  it("requires trimmed reference only for transferred GCash", () => {
    expect(
      validateGcashPaymentReference({
        paymentMethod: "ManualGCash",
        arrangement: "deferred",
        reference: "  ABC  ",
      }),
    ).toEqual({ ok: true, value: null });

    expect(
      validateGcashPaymentReference({
        paymentMethod: "ManualGCash",
        arrangement: "transferred",
        reference: "   ",
      }).ok,
    ).toBe(false);

    expect(
      validateGcashPaymentReference({
        paymentMethod: "ManualGCash",
        arrangement: "transferred",
        reference: "  REF-1  ",
      }),
    ).toEqual({ ok: true, value: "REF-1" });
  });

  it("enforces max length 64", () => {
    const long = "x".repeat(GCASH_PAYMENT_REFERENCE_MAX_LENGTH + 1);
    const result = validateGcashPaymentReference({
      paymentMethod: "ManualGCash",
      arrangement: "transferred",
      reference: long,
    });
    expect(result.ok).toBe(false);
  });

  it("never keeps reference for Cash", () => {
    expect(
      validateGcashPaymentReference({
        paymentMethod: "Cash",
        arrangement: "transferred",
        reference: "REF",
      }),
    ).toEqual({ ok: true, value: null });
  });
});

describe("normalizeGcashPaymentReference", () => {
  it("clears deferred references", () => {
    expect(normalizeGcashPaymentReference("deferred", "REF")).toBeNull();
    expect(normalizeGcashPaymentReference("transferred", "  REF  ")).toBe("REF");
  });
});
