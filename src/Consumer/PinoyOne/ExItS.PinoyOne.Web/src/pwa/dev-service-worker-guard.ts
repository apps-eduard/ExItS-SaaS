import { clearPinoyOneInstallation } from "@/pwa/pwa-ownership";
import {
  consumerStorageKey,
  readConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

const DEV_SW_CLEARED_SESSION_KEY = consumerStorageKey("devServiceWorkerCleared");

export type DevServiceWorkerRecovery = {
  recovered: boolean;
  willReload: boolean;
  unregistered: number;
  cachesCleared: number;
};

/**
 * Vite development must not remain controlled by a previously registered Pinoy One
 * production/preview worker for the same origin (common on Android emulator Chrome after
 * visiting preview/build). A stale worker can serve an older sign-in shell while desktop (no SW)
 * shows the current source. Only Pinoy One's own worker and `pinoy-one-*` caches are removed.
 */
export async function recoverDevelopmentOriginFromStaleServiceWorker(): Promise<DevServiceWorkerRecovery> {
  if (!import.meta.env.DEV) {
    return { recovered: false, willReload: false, unregistered: 0, cachesCleared: 0 };
  }

  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return { recovered: false, willReload: false, unregistered: 0, cachesCleared: 0 };
  }

  const { unregistered, cachesCleared } = await clearPinoyOneInstallation(window);
  const recovered = unregistered > 0 || cachesCleared > 0;
  if (!recovered) {
    return { recovered: false, willReload: false, unregistered: 0, cachesCleared: 0 };
  }

  // One reload per tab session so the next navigation is network/Vite-controlled.
  if (readConsumerItem("session", DEV_SW_CLEARED_SESSION_KEY) === "1") {
    return { recovered: true, willReload: false, unregistered, cachesCleared };
  }
  if (!writeConsumerItem("session", DEV_SW_CLEARED_SESSION_KEY, "1").ok) {
    return { recovered: true, willReload: false, unregistered, cachesCleared };
  }

  window.location.reload();
  return { recovered: true, willReload: true, unregistered, cachesCleared };
}

export { DEV_SW_CLEARED_SESSION_KEY };
