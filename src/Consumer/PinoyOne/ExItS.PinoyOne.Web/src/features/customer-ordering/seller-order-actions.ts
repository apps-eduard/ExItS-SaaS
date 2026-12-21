import type { CustomerOrderDto } from "@/api/products/pos/pos-customer-orders-client";

export type SellerOrderAction =
  | "Accept"
  | "Reject"
  | "ProposeSchedule"
  | "StartPreparing"
  | "MarkReady"
  | "OutForDelivery"
  | "MarkDelivered"
  | "MarkCollected"
  | "Complete";

function is(value: string, expected: string): boolean {
  return value.localeCompare(expected, undefined, { sensitivity: "accent" }) === 0;
}

/** Allowed seller transitions mirroring MAUI SellerOrderDetail — server remains authoritative. */
export function availableSellerActions(order: CustomerOrderDto): SellerOrderAction[] {
  if (is(order.status, "Submitted")) {
    const actions: SellerOrderAction[] = [];
    if (!order.pendingScheduleProposal) {
      actions.push("Accept");
    }
    actions.push("Reject");
    if (
      order.requestedPickupLocal
      || order.requestedDeliveryLocal
      || order.effectiveFulfillmentLocal
    ) {
      actions.push("ProposeSchedule");
    }
    return actions;
  }

  if (!is(order.status, "Accepted")) {
    return [];
  }

  const actions: SellerOrderAction[] = [];

  if (is(order.fulfillmentStatus, "Pending")) {
    actions.push("StartPreparing");
  }
  if (is(order.fulfillmentStatus, "Preparing")) {
    actions.push("MarkReady");
  }
  if (is(order.fulfillmentType, "Delivery") && is(order.fulfillmentStatus, "Ready")) {
    actions.push("OutForDelivery");
  }
  if (is(order.fulfillmentType, "Delivery") && is(order.fulfillmentStatus, "OutForDelivery")) {
    actions.push("MarkDelivered");
  }
  if (is(order.fulfillmentType, "Pickup") && is(order.fulfillmentStatus, "ReadyForPickup") && canCollect(order)) {
    actions.push("MarkCollected");
  }
  if (is(order.fulfillmentStatus, "Delivered") || is(order.fulfillmentStatus, "Collected")) {
    actions.push("Complete");
  }

  return actions;
}

function canCollect(order: CustomerOrderDto): boolean {
  const cashOrGcash = is(order.paymentMethod, "Cash") || is(order.paymentMethod, "ManualGCash");
  return !cashOrGcash || is(order.paymentStatus, "Paid");
}

export type SellerOrderFilter = "New" | "Preparing" | "Ready" | "Issues" | "All";

export function sellerFilterApiStatus(filter: SellerOrderFilter): string | undefined {
  switch (filter) {
    case "New":
      return "Submitted";
    case "Preparing":
    case "Ready":
      return "Accepted";
    default:
      return undefined;
  }
}

export function filterSellerOrdersClientSide<
  T extends { status: string; fulfillmentStatus: string },
>(items: T[], filter: SellerOrderFilter): T[] {
  if (filter === "All") {
    return items;
  }
  if (filter === "New") {
    return items.filter((o) => is(o.status, "Submitted"));
  }
  if (filter === "Preparing") {
    return items.filter(
      (o) =>
        is(o.status, "Accepted") &&
        (is(o.fulfillmentStatus, "Pending") || is(o.fulfillmentStatus, "Preparing")),
    );
  }
  if (filter === "Ready") {
    return items.filter(
      (o) =>
        is(o.fulfillmentStatus, "Ready") ||
        is(o.fulfillmentStatus, "ReadyForPickup") ||
        is(o.fulfillmentStatus, "OutForDelivery"),
    );
  }
  if (filter === "Issues") {
    return items.filter((o) => is(o.status, "Rejected") || is(o.status, "Cancelled"));
  }
  return items;
}

export function displayOrderStatusKey(
  order: {
    status: string;
    fulfillmentStatus: string;
    fulfillmentType: string;
    pendingScheduleProposal?: unknown;
  },
  audience: "buyer" | "seller" = "buyer",
): string {
  if (is(order.status, "Submitted")) {
    if (order.pendingScheduleProposal) {
      return "orders.sellerProposedSchedule";
    }
    return audience === "seller" ? "orders.statusNew" : "orders.statusPendingApproval";
  }
  if (is(order.status, "Rejected")) return "orders.statusRejected";
  if (is(order.status, "Cancelled")) return "orders.statusCancelled";
  if (is(order.status, "Completed")) return "orders.statusCompleted";
  if (is(order.fulfillmentStatus, "Pending")) return "orders.statusAccepted";
  if (is(order.fulfillmentStatus, "Preparing")) return "orders.statusPreparing";
  if (is(order.fulfillmentStatus, "Ready") || is(order.fulfillmentStatus, "ReadyForPickup")) {
    // Seller chip: both Ready / ReadyForPickup → "Ready". Buyer pickup → "Ready for Pickup".
    if (audience === "seller") return "orders.statusReady";
    return is(order.fulfillmentType, "Pickup") || is(order.fulfillmentStatus, "ReadyForPickup")
      ? "orders.statusReadyPickup"
      : "orders.statusReady";
  }
  if (is(order.fulfillmentStatus, "OutForDelivery")) return "orders.statusOutForDelivery";
  if (is(order.fulfillmentStatus, "Delivered")) return "orders.statusDelivered";
  if (is(order.fulfillmentStatus, "Collected")) return "orders.statusCollected";
  return "orders.statusAccepted";
}

/** Chip tone for buyer/seller order status display. */
export function orderStatusChipTone(order: {
  status: string;
  fulfillmentStatus: string;
}): "info" | "success" | "warning" | "danger" {
  if (is(order.status, "Rejected") || is(order.status, "Cancelled")) {
    return "danger";
  }
  if (is(order.status, "Submitted")) {
    return "warning";
  }
  if (
    is(order.status, "Completed")
    || is(order.fulfillmentStatus, "Delivered")
    || is(order.fulfillmentStatus, "Collected")
  ) {
    return "success";
  }
  return "info";
}
