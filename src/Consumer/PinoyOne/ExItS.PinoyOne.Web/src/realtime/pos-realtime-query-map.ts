import type { QueryClient } from "@tanstack/react-query";
import { PosRealtimeEventTypes, type PosRealtimeEventEnvelope } from "@/realtime/pos-realtime-event-types";

const CUSTOMER_ORDER_EVENTS = new Set<string>([
  PosRealtimeEventTypes.CustomerOrderSubmitted,
  PosRealtimeEventTypes.CustomerOrderAccepted,
  PosRealtimeEventTypes.CustomerOrderRejected,
  PosRealtimeEventTypes.CustomerOrderCancelled,
  PosRealtimeEventTypes.CustomerOrderPreparing,
  PosRealtimeEventTypes.CustomerOrderReadyForPickup,
  PosRealtimeEventTypes.CustomerOrderOutForDelivery,
  PosRealtimeEventTypes.CustomerOrderDelivered,
  PosRealtimeEventTypes.CustomerOrderCollected,
  PosRealtimeEventTypes.CustomerOrderCompleted,
  PosRealtimeEventTypes.CustomerOrderScheduleProposed,
  PosRealtimeEventTypes.CustomerOrderScheduleAccepted,
  PosRealtimeEventTypes.CustomerOrderScheduleDeclined,
  PosRealtimeEventTypes.CustomerOrderLinesAdjusted,
  PosRealtimeEventTypes.PaymentStatusChanged,
]);

/** Buyer-side invalidation for POS order and storefront events. */
export function applyPosRealtimeEventToQueries(
  queryClient: QueryClient,
  envelope: PosRealtimeEventEnvelope,
): void {
  if (
    envelope.eventType === PosRealtimeEventTypes.CatalogPricingChanged
    || envelope.eventType === PosRealtimeEventTypes.InventoryStockChanged
  ) {
    void queryClient.invalidateQueries({
      predicate: (q) => Array.isArray(q.queryKey) && q.queryKey[0] === "storefront",
    });
    return;
  }

  if (!CUSTOMER_ORDER_EVENTS.has(envelope.eventType)) {
    return;
  }

  const orderId = envelope.resourceId;
  void queryClient.invalidateQueries({ queryKey: ["personal", "my-orders"] });
  if (orderId) {
    void queryClient.invalidateQueries({ queryKey: ["personal", "my-order", orderId] });
  }
}
