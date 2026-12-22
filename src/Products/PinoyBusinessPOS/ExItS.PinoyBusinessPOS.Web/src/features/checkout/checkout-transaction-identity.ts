import {
  buildCheckoutSalePayload,
  type CheckoutSaleRequest,
} from "@/api/pos/pos-sales-client";
import { computeCartFingerprint } from "@/features/checkout/checkout-recovery-journal";

/**
 * Transaction identity (B6.1). The fingerprint stored with a checkout attempt is a one-way hash
 * of everything that defines the sale being confirmed, so a recorded sale is only ever adopted
 * by the cart that produced it. Two carts with the same total and the same number of lines but
 * different products, quantities, units, discounts, overrides, payment method, tender, customer
 * or shift never share a fingerprint.
 *
 * Built from the exact wire payload (`buildCheckoutSalePayload`), so any field the server's own
 * idempotency check hashes is also part of the identity. Left out on purpose: the sale id (it is
 * the thing being identified) and the seller document identity (a receipt header, not part of
 * the transaction).
 */
const IDENTITY_PLACEHOLDER_SALE_ID = "00000000-0000-0000-0000-000000000000";

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** Canonical text of the transaction. Exported for tests; never stored or sent. */
export function checkoutTransactionIdentity(
  request: CheckoutSaleRequest,
  amountToPay: number,
): string {
  const payload = buildCheckoutSalePayload({
    ...request,
    saleId: IDENTITY_PLACEHOLDER_SALE_ID,
    sellerDocumentIdentity: undefined,
  });
  return canonicalJson({
    payload,
    quotationId: request.quotationId ?? null,
    amountToPay: Number(amountToPay.toFixed(2)),
  });
}

export function computeCheckoutTransactionFingerprint(
  request: CheckoutSaleRequest,
  amountToPay: number,
): Promise<string> {
  return computeCartFingerprint(checkoutTransactionIdentity(request, amountToPay), amountToPay);
}
