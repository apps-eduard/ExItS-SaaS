import type { MessageKey } from "@/i18n/messages";
import type { CustomerStorefrontBranchDto } from "@/api/products/pos/pos-customer-orders-client";
import {
  deliveryAvailable,
  FulfillmentDelivery,
  FulfillmentPickup,
  pickupAvailable,
  resolveFulfillmentSelection,
} from "@/features/customer-ordering/personal-merchant-cart";
import {
  resolveCheckoutSchedulePolicy,
  resolveShopCheckoutScheduleMode,
} from "@/features/customer-ordering/checkout-schedule-policy";

export type CheckoutPlaceState = {
  busy: boolean;
  merchantContextLoading: boolean;
  cartEmpty: boolean;
  workspaceMissing: boolean;
  selectionMissing: boolean;
  branchId: string | null;
  canPlace: boolean;
  fulfillmentType: string;
  onlineOrdersPaused: boolean;
  fulfillmentAvailability: string | null;
  paymentMethod: string;
  utangInsufficient: boolean;
  /** Utang selected but no longer offered (credit withdrawn / unapproved). */
  utangIneligible?: boolean;
  /**
   * Manual GCash “already transferred” without a valid reference (required, max 64).
   * Entering a reference never marks payment Paid — seller confirmation only.
   */
  gcashReferenceInvalid?: boolean;
  deliveryIncomplete: boolean;
  deliveryQuoteUnavailable: boolean;
  buyerIdentityMissing: boolean;
  linkedCustomerMissing: boolean;
  /** When true, date and period are required before place (closed store with scheduling). */
  scheduleRequired?: boolean;
  scheduleComplete?: boolean;
  /** Closed and seller disabled scheduled orders while closed. */
  schedulingDisabledWhileClosed?: boolean;
  /** Price changes pending customer acknowledgment. */
  priceChangesPending?: boolean;
  /** Cart lines unavailable or over stock after refresh. */
  cartSyncBlocked?: boolean;
  /** Uncertain prior place must be reconciled first. */
  placeIntentUncertain?: boolean;
};

export type ShopCheckoutUiMode = "open" | "schedule" | "paused" | "closed" | "blocked";

export function shopCheckoutUiMode(
  branches: CustomerStorefrontBranchDto[],
  canCustomerDelivery: boolean,
  fulfillmentAvailability?: string | null,
  selectedBranch?: CustomerStorefrontBranchDto | null,
): ShopCheckoutUiMode {
  return resolveShopCheckoutScheduleMode(
    branches,
    canCustomerDelivery,
    fulfillmentAvailability,
    selectedBranch,
  );
}

export function checkoutSchedulePolicyForSelection(input: {
  fulfillmentAvailability: string | null | undefined;
  selectedBranch: CustomerStorefrontBranchDto | null | undefined;
  fulfillmentType: string;
  canCustomerDelivery: boolean;
  canPlace: boolean;
  scheduleCheckoutIntent?: boolean;
}) {
  return resolveCheckoutSchedulePolicy(input);
}

export function checkoutPlaceBlocker(state: CheckoutPlaceState): MessageKey | null {
  if (state.busy || state.merchantContextLoading) {
    return null;
  }
  if (state.workspaceMissing) {
    return "orders.checkoutMissingWorkspace";
  }
  if (state.cartEmpty) {
    return "orders.checkoutEmptyCart";
  }
  if (state.buyerIdentityMissing) {
    return "orders.missingBuyerIdentity";
  }
  if (state.linkedCustomerMissing) {
    return "orders.missingLinkedCustomer";
  }
  if (state.placeIntentUncertain) {
    return "orders.placeUncertainPending";
  }
  if (state.selectionMissing || !state.branchId) {
    return fulfillmentBlockerMessage(state.fulfillmentAvailability, state.fulfillmentType);
  }
  if (state.onlineOrdersPaused) {
    return "orders.placePaused";
  }
  if (state.schedulingDisabledWhileClosed) {
    return "orders.closedNoScheduling";
  }
  if (state.cartSyncBlocked) {
    return "orders.stockConflict";
  }
  if (state.priceChangesPending) {
    return "orders.priceChangesAcknowledgeRequired";
  }
  if (state.scheduleRequired && !state.scheduleComplete) {
    return "orders.scheduleDateTimeRequired";
  }
  if (!state.canPlace) {
    if (state.scheduleRequired && state.scheduleComplete) {
      // Scheduled placement while closed — server validates; do not hard-block on operational flags.
    } else {
      return fulfillmentBlockerMessage(
        state.fulfillmentAvailability,
        state.fulfillmentType,
      );
    }
  }
  if (state.paymentMethod === "Utang" && state.utangIneligible) {
    return "orders.utangNoLongerAvailable";
  }
  if (state.paymentMethod === "Utang" && state.utangInsufficient) {
    return "orders.utangInsufficient";
  }
  if (state.paymentMethod === "ManualGCash" && state.gcashReferenceInvalid) {
    return "orders.gcashReferenceRequired";
  }
  if (state.fulfillmentType === FulfillmentDelivery && state.deliveryIncomplete) {
    return "orders.deliveryFieldsRequired";
  }
  if (state.fulfillmentType === FulfillmentDelivery && state.deliveryQuoteUnavailable) {
    return "orders.deliveryUnavailable";
  }
  return null;
}

export function checkoutPlaceDisabled(state: CheckoutPlaceState): boolean {
  return (
    state.busy
    || state.merchantContextLoading
    || checkoutPlaceBlocker({ ...state, busy: false, merchantContextLoading: false }) !== null
  );
}

export function fulfillmentBlockerMessage(
  availability: string | null | undefined,
  fulfillmentType: string,
): MessageKey {
  switch (availability) {
    case "paused":
      return "orders.placePaused";
    case "no-method":
      return "orders.placeNoFulfillmentMethod";
    case "store-closed":
      return "orders.closedNoScheduling";
    case "schedule-available":
      return "orders.scheduleDateTimeRequired";
    case "delivery-unavailable":
      return "orders.placeDeliveryUnavailable";
    case "pickup-unavailable":
      return "orders.placePickupUnavailable";
    default:
      return fulfillmentType === FulfillmentDelivery
        ? "orders.placeDeliveryUnavailable"
        : "orders.placePickupUnavailable";
  }
}

export function shopCheckoutBlocker(
  branches: CustomerStorefrontBranchDto[],
  canCustomerDelivery: boolean,
  fulfillmentAvailability?: string | null,
): MessageKey | null {
  const availability = fulfillmentAvailability ?? null;
  if (availability === "schedule-available") {
    return null;
  }
  if (availability === "store-closed") {
    return "orders.closedNoScheduling";
  }

  const mode = shopCheckoutUiMode(branches, canCustomerDelivery, availability);
  if (mode === "schedule") {
    return null;
  }
  if (mode === "closed") {
    return "orders.closedNoScheduling";
  }

  const placeable = branches.some(
    (branch) =>
      !branch.onlineOrdersPaused
      && branch.customerOrderingOperational
      && ((branch.pickupEnabled && branch.pickupOperational)
        || (canCustomerDelivery && branch.deliveryEnabled && branch.deliveryOperational)),
  );
  if (placeable) {
    return null;
  }

  if (availability === "paused" || mode === "paused") {
    return "orders.placePaused";
  }

  const selection = resolveFulfillmentSelection(
    branches,
    canCustomerDelivery,
    pickupAvailable(branches) || !deliveryAvailable(branches, canCustomerDelivery)
      ? FulfillmentPickup
      : FulfillmentDelivery,
    null,
  );
  if (!pickupAvailable(branches) && !deliveryAvailable(branches, canCustomerDelivery)) {
    return fulfillmentBlockerMessage(availability ?? "no-method", selection.fulfillmentType);
  }
  return fulfillmentBlockerMessage(availability, selection.fulfillmentType);
}

export function isUtangPaymentEligible(input: {
  creditStatus?: string | null;
  availableCredit?: number | null;
}): boolean {
  return input.creditStatus === "Approved" && (input.availableCredit ?? 0) > 0;
}

/** Compare payable total (merchandise + delivery fee) against available credit. */
export function isUtangCreditInsufficient(input: {
  availableCredit: number;
  merchandiseSubtotal: number;
  deliveryFee: number;
}): boolean {
  const total = Math.round((input.merchandiseSubtotal + input.deliveryFee) * 100) / 100;
  return total > input.availableCredit;
}

export function resolveCheckoutPaymentMethod(input: {
  selected: string;
  utangEligible: boolean;
  fallback?: string;
}): { paymentMethod: string; resetFromUtang: boolean } {
  if (input.selected === "Utang" && !input.utangEligible) {
    return { paymentMethod: input.fallback ?? "Cash", resetFromUtang: true };
  }
  return { paymentMethod: input.selected, resetFromUtang: false };
}
