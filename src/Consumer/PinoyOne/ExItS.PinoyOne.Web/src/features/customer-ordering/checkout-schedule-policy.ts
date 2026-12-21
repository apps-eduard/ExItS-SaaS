import type { CustomerStorefrontBranchDto } from "@/api/products/pos/pos-customer-orders-client";
import {
  FulfillmentDelivery,
  deliveryAvailable,
  pickupAvailable,
} from "@/features/customer-ordering/personal-merchant-cart";

export type CheckoutSchedulePolicy = {
  /** UI mode for cart / checkout chrome. */
  mode: "open" | "schedule" | "paused" | "closed" | "blocked";
  /** Preferred day+period is required before place. */
  scheduleRequired: boolean;
  /** Show the closed-store schedule banner (never when the store is open). */
  showClosedScheduleBanner: boolean;
  /** Closed and seller disabled AcceptScheduledOrdersWhileClosed. */
  schedulingDisabledWhileClosed: boolean;
};

/**
 * Align FE schedule requirements with backend CustomerOrderPlaceBranchGate /
 * CustomerStorefrontFulfillment (AcceptScheduledOrdersWhileClosed + pause wins).
 */
export function resolveCheckoutSchedulePolicy(input: {
  fulfillmentAvailability: string | null | undefined;
  selectedBranch: CustomerStorefrontBranchDto | null | undefined;
  fulfillmentType: string;
  canCustomerDelivery: boolean;
  canPlace: boolean;
  /** ?schedule=1 only prefers scheduling UI; must not force closed banner while open. */
  scheduleCheckoutIntent?: boolean;
}): CheckoutSchedulePolicy {
  const availability = input.fulfillmentAvailability ?? null;
  const branch = input.selectedBranch ?? null;

  if (branch?.onlineOrdersPaused || availability === "paused") {
    return {
      mode: "paused",
      scheduleRequired: false,
      showClosedScheduleBanner: false,
      schedulingDisabledWhileClosed: false,
    };
  }

  if (input.canPlace) {
    return {
      mode: "open",
      scheduleRequired: false,
      showClosedScheduleBanner: false,
      schedulingDisabledWhileClosed: false,
    };
  }

  const acceptScheduled = branch?.acceptScheduledOrdersWhileClosed === true;
  const methodCapable =
    input.fulfillmentType.toLowerCase() === FulfillmentDelivery.toLowerCase()
      ? input.canCustomerDelivery && branch?.deliveryEnabled === true
      : branch?.pickupEnabled === true;

  const closedByHours =
    branch != null
    && branch.customerOrderingOperational !== true
    && !branch.onlineOrdersPaused;

  if (availability === "schedule-available" || (closedByHours && acceptScheduled && methodCapable)) {
    return {
      mode: "schedule",
      scheduleRequired: true,
      showClosedScheduleBanner: true,
      schedulingDisabledWhileClosed: false,
    };
  }

  if (availability === "store-closed" || (closedByHours && !acceptScheduled)) {
    return {
      mode: "closed",
      scheduleRequired: false,
      showClosedScheduleBanner: false,
      schedulingDisabledWhileClosed: true,
    };
  }

  if (availability === "no-method" || availability === "pickup-unavailable" || availability === "delivery-unavailable") {
    return {
      mode: "blocked",
      scheduleRequired: false,
      showClosedScheduleBanner: false,
      schedulingDisabledWhileClosed: false,
    };
  }

  // schedule=1 while open is handled above via canPlace. If still here with intent only, do not invent closed.
  if (input.scheduleCheckoutIntent && acceptScheduled && methodCapable && closedByHours) {
    return {
      mode: "schedule",
      scheduleRequired: true,
      showClosedScheduleBanner: true,
      schedulingDisabledWhileClosed: false,
    };
  }

  return {
    mode: "blocked",
    scheduleRequired: false,
    showClosedScheduleBanner: false,
    schedulingDisabledWhileClosed: false,
  };
}

/** Cart-level mode from storefront availability + first usable branch. */
export function resolveShopCheckoutScheduleMode(
  branches: CustomerStorefrontBranchDto[],
  canCustomerDelivery: boolean,
  fulfillmentAvailability?: string | null,
  selectedBranch?: CustomerStorefrontBranchDto | null,
): CheckoutSchedulePolicy["mode"] {
  const availability = fulfillmentAvailability ?? null;
  if (selectedBranch?.onlineOrdersPaused || availability === "paused") {
    return "paused";
  }

  const immediate = branches.some(
    (branch) =>
      !branch.onlineOrdersPaused
      && branch.customerOrderingOperational
      && ((branch.pickupEnabled && branch.pickupOperational)
        || (canCustomerDelivery && branch.deliveryEnabled && branch.deliveryOperational)),
  );
  if (immediate) {
    return "open";
  }

  if (availability === "schedule-available") {
    return "schedule";
  }

  if (availability === "store-closed") {
    return "closed";
  }

  const anyAccept =
    branches.some(
      (b) =>
        !b.onlineOrdersPaused
        && b.acceptScheduledOrdersWhileClosed
        && b.customerOrderingOperational !== true
        && (b.pickupEnabled || (canCustomerDelivery && b.deliveryEnabled)),
    );
  if (anyAccept && (pickupAvailable(branches) || deliveryAvailable(branches, canCustomerDelivery))) {
    return "schedule";
  }

  if (
    branches.some(
      (b) =>
        !b.onlineOrdersPaused
        && b.customerOrderingOperational !== true
        && !b.acceptScheduledOrdersWhileClosed,
    )
  ) {
    return "closed";
  }

  return "blocked";
}
