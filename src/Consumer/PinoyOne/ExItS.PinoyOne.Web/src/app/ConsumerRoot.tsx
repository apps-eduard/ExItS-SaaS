import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ToastNavigateBridge } from "@/components/exits/ToastNavigateBridge";
import { ConnectivityHost } from "@/connectivity/ConnectivityHost";
import { PersonalMerchantCartProvider } from "@/features/customer-ordering/PersonalMerchantCartProvider";
import { NotificationsOverlayHost } from "@/features/personal/NotificationsOverlay";
import { PreferencesOverlayHost } from "@/features/preferences/PreferencesOverlay";
import { PwaUpdateHost } from "@/pwa/PwaUpdateHost";
import { ExitsRealtimeProvider } from "@/realtime/ExitsRealtimeProvider";
import { SessionProvider } from "@/session/SessionProvider";

/**
 * Pinoy One root: Consumer session, Platform realtime and the buyer cart only.
 * No workspace binding, POS realtime, shift, seller cart or selling-mode providers.
 */
export function ConsumerRoot() {
  return (
    <SessionProvider>
      <ExitsRealtimeProvider>
        <PersonalMerchantCartProvider>
          <ToastNavigateBridge />
          <ConnectivityHost />
          <PwaUpdateHost />
          {/* Route-level lazy pages suspend here (null = no CLS shell shift). */}
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
          {/* Overlay hosts need Router context (useNavigate / Link inside panels). */}
          <PreferencesOverlayHost />
          <NotificationsOverlayHost />
        </PersonalMerchantCartProvider>
      </ExitsRealtimeProvider>
    </SessionProvider>
  );
}
