import { useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { exitsRealtimeConnection } from "@/realtime/exits-realtime-connection";
import { applyRealtimeEventToQueries } from "@/realtime/realtime-query-map";

/**
 * Mount once under QueryClientProvider.
 * Subscribes to Platform /hubs/exits-realtime and maps envelopes to targeted query invalidation.
 */
export function ExitsRealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (import.meta.env.MODE === "test") {
      return;
    }

    const unsubscribe = exitsRealtimeConnection.subscribe((envelope) => {
      applyRealtimeEventToQueries(queryClient, envelope);
    });
    const unsubReconnect = exitsRealtimeConnection.onReconnected(() => {
      // Missed-event recovery: refetch Personal data and storefront probes.
      void queryClient.invalidateQueries({
        predicate: (q) =>
          Array.isArray(q.queryKey)
          && (q.queryKey[0] === "personal"
            || q.queryKey[0] === "storefront"
            || q.queryKey[0] === "session"),
      });
    });

    return () => {
      unsubscribe();
      unsubReconnect();
    };
  }, [queryClient]);

  return <>{children}</>;
}
