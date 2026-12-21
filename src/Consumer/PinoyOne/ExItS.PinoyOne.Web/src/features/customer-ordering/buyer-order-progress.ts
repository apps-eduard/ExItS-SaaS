/**
 * Buyer-facing order progress steps from server-confirmed status fields.
 * Cancelled / Rejected are terminal — no fabricating intermediate steps.
 */

export type BuyerOrderProgressStepId =
  | "submitted"
  | "accepted"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed";

export type BuyerOrderProgressStep = {
  id: BuyerOrderProgressStepId;
  /** i18n MessageKey under orders.* */
  labelKey: string;
};

export type BuyerOrderProgressModel = {
  steps: BuyerOrderProgressStep[];
  /** Index of the current step (last completed / active). -1 when terminal cancel/reject. */
  activeIndex: number;
  /** Steps at or before activeIndex are complete (inclusive). */
  completedThrough: number;
  terminal: "none" | "cancelled" | "rejected";
  isDelivery: boolean;
};

function is(value: string, expected: string): boolean {
  return value.localeCompare(expected, undefined, { sensitivity: "accent" }) === 0;
}

const PICKUP_STEPS: BuyerOrderProgressStep[] = [
  { id: "submitted", labelKey: "orders.progressSubmitted" },
  { id: "accepted", labelKey: "orders.progressAccepted" },
  { id: "preparing", labelKey: "orders.progressPreparing" },
  { id: "ready", labelKey: "orders.progressReadyPickup" },
  { id: "completed", labelKey: "orders.progressCollected" },
];

const DELIVERY_STEPS: BuyerOrderProgressStep[] = [
  { id: "submitted", labelKey: "orders.progressSubmitted" },
  { id: "accepted", labelKey: "orders.progressAccepted" },
  { id: "preparing", labelKey: "orders.progressPreparing" },
  { id: "ready", labelKey: "orders.progressReady" },
  { id: "out_for_delivery", labelKey: "orders.progressOutForDelivery" },
  { id: "completed", labelKey: "orders.progressDelivered" },
];

function resolveActiveIndex(
  order: {
    status: string;
    fulfillmentStatus: string;
    fulfillmentType: string;
  },
  isDelivery: boolean,
): number {
  if (is(order.status, "Submitted")) return 0;
  if (is(order.status, "Completed")) {
    return isDelivery ? DELIVERY_STEPS.length - 1 : PICKUP_STEPS.length - 1;
  }
  if (!is(order.status, "Accepted")) return 0;

  if (is(order.fulfillmentStatus, "Pending")) return 1;
  if (is(order.fulfillmentStatus, "Preparing")) return 2;
  if (
    is(order.fulfillmentStatus, "Ready")
    || is(order.fulfillmentStatus, "ReadyForPickup")
  ) {
    return 3;
  }
  if (isDelivery && is(order.fulfillmentStatus, "OutForDelivery")) return 4;
  if (
    is(order.fulfillmentStatus, "Delivered")
    || is(order.fulfillmentStatus, "Collected")
  ) {
    return isDelivery ? 5 : 4;
  }
  return 1;
}

export function resolveBuyerOrderProgress(order: {
  status: string;
  fulfillmentStatus: string;
  fulfillmentType: string;
}): BuyerOrderProgressModel {
  const isDelivery = is(order.fulfillmentType, "Delivery");
  if (is(order.status, "Cancelled")) {
    return {
      steps: isDelivery ? DELIVERY_STEPS : PICKUP_STEPS,
      activeIndex: -1,
      completedThrough: -1,
      terminal: "cancelled",
      isDelivery,
    };
  }
  if (is(order.status, "Rejected")) {
    return {
      steps: isDelivery ? DELIVERY_STEPS : PICKUP_STEPS,
      activeIndex: -1,
      completedThrough: -1,
      terminal: "rejected",
      isDelivery,
    };
  }

  const steps = isDelivery ? DELIVERY_STEPS : PICKUP_STEPS;
  const activeIndex = resolveActiveIndex(order, isDelivery);
  return {
    steps,
    activeIndex,
    completedThrough: activeIndex,
    terminal: "none",
    isDelivery,
  };
}
