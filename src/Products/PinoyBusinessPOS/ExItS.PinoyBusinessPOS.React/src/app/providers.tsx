import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ConnectivityProvider } from "@/connectivity/ConnectivityProvider";
import { ToastProvider } from "@/components/exits/ToastProvider";
import { attachGlobalQueryErrorHandlers } from "@/diagnostics/attach-global-query-error-handlers";
import { NotificationsOverlayProvider } from "@/features/personal/NotificationsOverlay";
import { PreferencesOverlayProvider } from "@/features/preferences/PreferencesOverlay";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";
import { OfflineSyncProvider } from "@/offline/OfflineSyncProvider";
import { OutboxSyncHost } from "@/offline/OutboxSyncHost";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { TOOLTIP_GLOBAL_HOVER_DELAY_MS } from "@/features/ui-standards/tooltip-global-default";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          refetchOnWindowFocus: false,
          /** Dedupes StrictMode/multi-subscriber mounts without freezing financial freshness. */
          staleTime: 15_000,
        },
        mutations: {
          /**
           * React Query's default is to pause a mutation while the browser reports offline and
           * fire it on reconnect. This app must not do that: the offline-capable writes decide
           * for themselves whether to reach the network or enqueue an encrypted operation, and a
           * paused mutation never runs that decision — it leaves the person watching a spinner
           * while nothing is saved, then posts later outside the outbox that guards replay.
           * Running always means an offline write reaches its own offline branch, and a write
           * with no offline branch fails visibly instead of silently deferring.
           */
          networkMode: "always",
        },
      },
    });
    attachGlobalQueryErrorHandlers(client);
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <I18nProvider>
          <ToastProvider>
            <ConnectivityProvider>
              <OfflineSyncProvider>
                <OutboxSyncHost />
                <PreferencesOverlayProvider>
                  <NotificationsOverlayProvider>
                    <TooltipProvider
                      delayDuration={TOOLTIP_GLOBAL_HOVER_DELAY_MS}
                      disableHoverableContent
                    >
                      {children}
                    </TooltipProvider>
                  </NotificationsOverlayProvider>
                </PreferencesOverlayProvider>
              </OfflineSyncProvider>
            </ConnectivityProvider>
          </ToastProvider>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
