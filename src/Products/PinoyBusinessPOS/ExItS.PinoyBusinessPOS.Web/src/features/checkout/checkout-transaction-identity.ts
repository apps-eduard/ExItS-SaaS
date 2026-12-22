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

/**
 * Canonical text of the transaction. Exported for tests; never stored or sent.
 *
 * `cartInstanceId` is the live cart the request came from (B6.1.1). Two carts built separately
 * with identical lines are separate transactions, so the sale of one is never adopted by the
 * other. The id is random per cart and carries no personal or payment data.
 */
export function checkoutTransactionIdentity(
  request: CheckoutSaleRequest,
  amountToPay: number,
  cartInstanceId: string | null = null,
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
    cartInstanceId,
  });
}

export function computeCheckoutTransactionFingerprint(
  request: CheckoutSaleRequest,
  amountToPay: number,
  cartInstanceId: string | null = null,
): Promise<string> {
  return computeCartFingerprint(
    checkoutTransactionIdentity(request, amountToPay, cartInstanceId),
    amountToPay,
  );
}
