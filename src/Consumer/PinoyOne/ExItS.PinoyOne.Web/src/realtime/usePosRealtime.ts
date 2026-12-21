import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { posRealtimeConnection } from "@/realtime/pos-realtime-connection";
import { applyPosRealtimeEventToQueries } from "@/realtime/pos-realtime-query-map";

/** Watch a buyer order on the seller's POS hub while the page is mounted. */
export function usePosRealtimeOrderWatch(
  sellerOrganizationId: string | undefined,
  orderId: string | undefined,
): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!sellerOrganizationId || !orderId || import.meta.env.MODE === "test") {
      return;
    }
    const unsubscribe = posRealtimeConnection.subscribe((envelope) => {
      applyPosRealtimeEventToQueries(queryClient, envelope);
    });
    void posRealtimeConnection.joinOrder(sellerOrganizationId, orderId);
    return () => {
      unsubscribe();
      void posRealtimeConnection.leaveOrder(sellerOrganizationId, orderId);
    };
  }, [queryClient, sellerOrganizationId, orderId]);
}
