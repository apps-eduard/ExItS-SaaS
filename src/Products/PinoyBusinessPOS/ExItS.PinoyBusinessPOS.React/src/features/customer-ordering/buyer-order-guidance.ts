import type { MessageKey } from "@/i18n/messages";

function is(value: string, expected: string): boolean {
  return value.localeCompare(expected, undefined, { sensitivity: "accent" }) === 0;
}

/** Customer-facing guidance copy for the current server-confirmed order state. */
export function resolveBuyerOrderGuidanceKey(order: {
  status: string;
  fulfillmentStatus: string;
  fulfillmentType: string;
  pendingScheduleProposal?: unknown;
}): MessageKey {
  if (is(order.status, "Cancelled")) return "orders.guidanceCancelled";
  if (is(order.status, "Rejected")) return "orders.guidanceRejected";
  if (is(order.status, "Completed")) return "orders.guidanceCompleted";
  if (order.pendingScheduleProposal) return "orders.guidanceScheduleProposal";
  if (is(order.status, "Submitted")) return "orders.guidancePendingApproval";
  if (is(order.fulfillmentStatus, "Pending")) return "orders.guidanceAccepted";
  if (is(order.fulfillmentStatus, "Preparing")) return "orders.guidancePreparing";
  if (
    is(order.fulfillmentStatus, "Ready")
    || is(order.fulfillmentStatus, "ReadyForPickup")
  ) {
    return is(order.fulfillmentType, "Delivery")
      ? "orders.guidanceReadyDelivery"
      : "orders.guidanceReadyPickup";
  }
  if (is(order.fulfillmentStatus, "OutForDelivery")) {
    return "orders.guidanceOutForDelivery";
  }
  if (
    is(order.fulfillmentStatus, "Delivered")
    || is(order.fulfillmentStatus, "Collected")
  ) {
    return "orders.guidanceCompleted";
  }
  return "orders.guidanceAccepted";
}
