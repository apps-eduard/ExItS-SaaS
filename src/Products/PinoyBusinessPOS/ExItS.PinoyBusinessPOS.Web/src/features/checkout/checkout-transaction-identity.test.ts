import { describe, expect, it } from "vitest";
import type { CheckoutSaleRequest } from "@/api/pos/pos-sales-client";
import {
  checkoutTransactionIdentity,
  computeCheckoutTransactionFingerprint,
} from "@/features/checkout/checkout-transaction-identity";

const COKE = "11111111-1111-4111-8111-111111111111";
const CHIPS = "22222222-2222-4222-8222-222222222222";
const UNIT_A = "33333333-3333-4333-8333-333333333333";
const UNIT_B = "44444444-4444-4444-8444-444444444444";
const SHIFT = "55555555-5555-4555-8555-555555555555";
const CUSTOMER = "66666666-6666-4666-8666-666666666666";
const OTHER_CUSTOMER = "77777777-7777-4777-8777-777777777777";
const SALE_1 = "88888888-8888-4888-8888-888888888888";
const SALE_2 = "99999999-9999-4999-8999-999999999999";

/** 75.00 in one line: three Coke at 25.00. */
const base: CheckoutSaleRequest = {
  lines: [{ productId: COKE, quantity: 3 }],
  paymentMethod: "Cash",
  amountTendered: 75,
  saleId: SALE_1,
  shiftId: SHIFT,
};

const fingerprint = (request: CheckoutSaleRequest, amount = 75) =>
  computeCheckoutTransactionFingerprint(request, amount);

describe("checkout transaction identity", () => {
  it("is the same cart regardless of sale id, seller header and key order", async () => {
    const same = await fingerprint({
      saleId: SALE_2,
      shiftId: SHIFT,
      amountTendered: 75,
      paymentMethod: "Cash",
      lines: [{ quantity: 3, productId: COKE }],
      sellerDocumentIdentity: { businessName: "Another header" },
    });
    expect(same).toBe(await fingerprint(base));
    expect(same).toMatch(/^[0-9a-f]{64}$/);
  });

  const differing: Array<[string, CheckoutSaleRequest, number?]> = [
    ["a different product with the same total and line count", { ...base, lines: [{ productId: CHIPS, quantity: 5 }] }],
    ["a different quantity", { ...base, lines: [{ productId: COKE, quantity: 4 }] }, 100],
    ["a different selling unit", { ...base, lines: [{ productId: COKE, quantity: 3, sellingUnitId: UNIT_A, enteredQuantity: 3 }] }],
    [
      "another selling unit of the same product",
      { ...base, lines: [{ productId: COKE, quantity: 3, sellingUnitId: UNIT_B, enteredQuantity: 3 }] },
    ],
    ["an extra line", { ...base, lines: [{ productId: COKE, quantity: 3 }, { productId: CHIPS, quantity: 1 }] }],
    [
      "a line discount",
      { ...base, discounts: [{ scope: "Line", method: "FixedAmount", value: 5, reason: "Promo", lineNumber: 1 }] },
    ],
    [
      "a sale discount",
      { ...base, discounts: [{ scope: "Sale", method: "Percentage", value: 10, reason: "Promo" }] },
    ],
    ["a price override", { ...base, priceOverrides: [{ requestedUnitPrice: 20, reason: "Manager", lineNumber: 1 }] }],
    ["another payment method", { ...base, paymentMethod: "ManualGCash", gCashReference: "REF123" }],
    ["another tender", { ...base, amountTendered: 100 }],
    ["a customer", { ...base, customerId: CUSTOMER }],
    ["another customer", { ...base, customerId: OTHER_CUSTOMER }],
    ["a business buyer", { ...base, buyerPartyKind: "Organization", buyerOrganizationId: CUSTOMER }],
    ["another shift", { ...base, shiftId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }],
    ["a quotation", { ...base, quotationId: CUSTOMER }],
    ["a different amount shown to the cashier", base, 74.99],
  ];

  it.each(differing)("differs for %s", async (_label, request, amount) => {
    expect(await fingerprint(request, amount)).not.toBe(await fingerprint(base));
  });

  it("separates a Utang due date and a GCash reference", async () => {
    const utang: CheckoutSaleRequest = { ...base, paymentMethod: "Utang", customerId: CUSTOMER };
    const a = await fingerprint({ ...utang, dueDate: "2027-01-01" });
    const b = await fingerprint({ ...utang, dueDate: "2027-02-01" });
    expect(a).not.toBe(b);
    const g1 = await fingerprint({ ...base, paymentMethod: "ManualGCash", gCashReference: "A1" });
    const g2 = await fingerprint({ ...base, paymentMethod: "ManualGCash", gCashReference: "A2" });
    expect(g1).not.toBe(g2);
  });

  it("separates identical carts built as separate transactions", async () => {
    const cartA = await computeCheckoutTransactionFingerprint(base, 75, "cart-a");
    const cartB = await computeCheckoutTransactionFingerprint(base, 75, "cart-b");
    expect(cartA).not.toBe(cartB);
    expect(await computeCheckoutTransactionFingerprint(base, 75, "cart-a")).toBe(cartA);
  });

  it("holds no readable cart data in what it hashes into storage", async () => {
    const text = checkoutTransactionIdentity({ ...base, customerId: CUSTOMER }, 75);
    expect(text).toContain(CUSTOMER);
    const hash = await fingerprint({ ...base, customerId: CUSTOMER });
    expect(hash).not.toContain(CUSTOMER);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});
