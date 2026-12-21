import { FulfillmentDelivery, FulfillmentPickup } from "@/features/customer-ordering/personal-merchant-cart";
import type { MessageKey } from "@/i18n/messages";

/** Domain: CustomerOrder.PaymentReferenceMaxLength */
export const GCASH_PAYMENT_REFERENCE_MAX_LENGTH = 64 as const;

export type GcashPaymentArrangement = "deferred" | "transferred";

/**
 * Optional store/branch GCash policy. Personal storefront does not expose these yet —
 * callers pass null/undefined and resolveDeferredGcashLabel uses safe defaults.
 */
export type GcashStorePaymentPolicy = {
  /**
   * When true, delivery may offer “Pay upon delivery” for Manual GCash.
   * Do NOT infer from Cash/COD alone.
   */
  allowGcashOnDelivery?: boolean | null;
  /**
   * When true, delivery must use advance/transfer intent (deferred label = after confirmation).
   * Backend does not yet gate dispatch on this — UI-only until enforcement exists.
   */
  requireGcashAdvancePayment?: boolean | null;
};

export type GcashDeferredLabelKind =
  | "pay_during_pickup"
  | "pay_upon_delivery"
  | "pay_after_confirmation";

export function resolveGcashDeferredLabelKind(
  fulfillmentType: string,
  policy?: GcashStorePaymentPolicy | null,
): GcashDeferredLabelKind {
  const isDelivery =
    fulfillmentType.localeCompare(FulfillmentDelivery, undefined, {
      sensitivity: "accent",
    }) === 0;
  if (!isDelivery) {
    return "pay_during_pickup";
  }
  if (policy?.requireGcashAdvancePayment === true) {
    return "pay_after_confirmation";
  }
  if (policy?.allowGcashOnDelivery === true) {
    return "pay_upon_delivery";
  }
  // No storefront policy today — never invent GCash-on-delivery permission.
  return "pay_after_confirmation";
}

export function gcashDeferredLabelKey(kind: GcashDeferredLabelKind): MessageKey {
  switch (kind) {
    case "pay_during_pickup":
      return "orders.gcashPayDuringPickup";
    case "pay_upon_delivery":
      return "orders.gcashPayUponDelivery";
    case "pay_after_confirmation":
    default:
      return "orders.gcashPayAfterConfirmation";
  }
}

/** Default arrangement when selecting Manual GCash — always deferred. */
export const GCASH_ARRANGEMENT_DEFAULT: GcashPaymentArrangement = "deferred";

export function normalizeGcashPaymentReference(
  arrangement: GcashPaymentArrangement,
  raw: string,
): string | null {
  if (arrangement !== "transferred") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export type GcashReferenceValidation =
  | { ok: true; value: string | null }
  | { ok: false; messageKey: MessageKey };

export function validateGcashPaymentReference(input: {
  paymentMethod: string;
  arrangement: GcashPaymentArrangement;
  reference: string;
}): GcashReferenceValidation {
  const isGcash =
    input.paymentMethod.localeCompare("ManualGCash", undefined, {
      sensitivity: "accent",
    }) === 0
    || input.paymentMethod.localeCompare("GCash", undefined, {
      sensitivity: "accent",
    }) === 0;

  if (!isGcash) {
    return { ok: true, value: null };
  }

  if (input.arrangement !== "transferred") {
    return { ok: true, value: null };
  }

  const trimmed = input.reference.trim();
  if (!trimmed) {
    return { ok: false, messageKey: "orders.gcashReferenceRequired" };
  }
  if (trimmed.length > GCASH_PAYMENT_REFERENCE_MAX_LENGTH) {
    return { ok: false, messageKey: "orders.gcashReferenceTooLong" };
  }
  return { ok: true, value: trimmed };
}

export function isPickupFulfillment(fulfillmentType: string): boolean {
  return (
    fulfillmentType.localeCompare(FulfillmentPickup, undefined, {
      sensitivity: "accent",
    }) === 0
  );
}
