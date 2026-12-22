import { PWA_CACHE_PREFIX, PWA_SCOPE } from "@/pwa/pwa-manifest";

/** Pinoy One's worker script (vite-plugin-pwa `filename`). */
export const PWA_SERVICE_WORKER_PATH = "/sw.js";

/**
 * Workbox names every Pinoy One cache `pinoy-one-…` (precache, runtime, on-demand, fonts).
 * Caches of other applications on a shared origin never match.
 */
export function isPinoyOneCacheName(name: string): boolean {
  return name === PWA_CACHE_PREFIX || name.startsWith(`${PWA_CACHE_PREFIX}-`);
}

function scriptPath(registration: ServiceWorkerRegistration): string | null {
  const worker = registration.active ?? registration.waiting ?? registration.installing;
  if (!worker) {
    return null;
  }
  try {
    return new URL(worker.scriptURL).pathname;
  } catch {
    return null;
  }
}

/**
 * Pinoy One owns only the worker it registers itself: `/sw.js` at the root scope of this origin.
 * Workers at other scopes or with other scripts belong to someone else and stay registered.
 */
export function isPinoyOneRegistration(
  registration: ServiceWorkerRegistration,
  origin: string,
): boolean {
  let scope: URL;
  try {
    scope = new URL(registration.scope);
  } catch {
    return false;
  }
  if (scope.origin !== origin || scope.pathname !== PWA_SCOPE) {
    return false;
  }
  const path = scriptPath(registration);
  return path === null || path === PWA_SERVICE_WORKER_PATH;
}

export type PwaCleanupResult = { unregistered: number; cachesCleared: number };

/** Removes Pinoy One's worker and caches only. Never throws. */
export async function clearPinoyOneInstallation(
  target: Window = window,
): Promise<PwaCleanupResult> {
  let unregistered = 0;
  let cachesCleared = 0;

  if ("serviceWorker" in target.navigator) {
    try {
      const registrations = await target.navigator.serviceWorker.getRegistrations();
      for (const registration of registrations) {
        if (isPinoyOneRegistration(registration, target.location.origin)) {
          if (await registration.unregister().catch(() => false)) {
            unregistered += 1;
          }
        }
      }
    } catch {
      // Service workers unavailable (private mode, insecure context).
    }
  }

  if ("caches" in target) {
    try {
      const names = await target.caches.keys();
      for (const name of names.filter(isPinoyOneCacheName)) {
        if (await target.caches.delete(name).catch(() => false)) {
          cachesCleared += 1;
        }
      }
    } catch {
      // Cache Storage unavailable or denied.
    }
  }

  return { unregistered, cachesCleared };
}
