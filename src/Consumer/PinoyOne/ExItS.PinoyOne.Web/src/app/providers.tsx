import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ConnectivityProvider } from "@/connectivity/ConnectivityProvider";
import { ToastProvider } from "@/components/exits/ToastProvider";
import { attachGlobalQueryErrorHandlers } from "@/diagnostics/attach-global-query-error-handlers";
import { NotificationsOverlayProvider } from "@/features/personal/NotificationsOverlay";
import { PreferencesOverlayProvider } from "@/features/preferences/PreferencesOverlay";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { TOOLTIP_GLOBAL_HOVER_DELAY_MS } from "@/design-system/locks/tooltip-global-default";

/**
 * Pinoy One providers. Consumer Web is online-only (PERS-WEB-ONLINE-ONLY-01): no offline sync,
 * outbox replay or POS operational stores boot here.
 */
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
          /** Online-only writes fail visibly instead of pausing until reconnect. */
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
            </ConnectivityProvider>
          </ToastProvider>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
