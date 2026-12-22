import {
  isPosOwnedCacheName,
  posPrecacheNames,
  posScopeUrl,
  POS_SW_SCRIPT_PATH,
} from "@/pwa/pos-app-identity";

type RegistrationLike = Pick<ServiceWorkerRegistration, "scope" | "unregister"> & {
  active?: { scriptURL: string } | null;
  waiting?: { scriptURL: string } | null;
  installing?: { scriptURL: string } | null;
};

function registrationScriptUrl(registration: RegistrationLike): string | null {
  return (
    registration.active?.scriptURL ??
    registration.waiting?.scriptURL ??
    registration.installing?.scriptURL ??
    null
  );
}

function pathOf(url: string): string | null {
  try {
    return new URL(url).pathname;
  } catch {
    return null;
  }
}

function originOf(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

/**
 * A registration is verified POS-owned only with positive evidence: it is bound to the POS scope
 * on this origin, runs the POS worker script, and a POS precache for that scope exists.
 * Anything else (another app, another scope, or a worker without its precache) is left alone.
 */
export function isVerifiedPosRegistration(
  registration: RegistrationLike,
  origin: string,
  cacheNames: readonly string[],
): boolean {
  if (registration.scope !== posScopeUrl(origin)) {
    return false;
  }
  const script = registrationScriptUrl(registration);
  if (!script || originOf(script) !== origin || pathOf(script) !== POS_SW_SCRIPT_PATH) {
    return false;
  }
  const precaches = posPrecacheNames(origin);
  return cacheNames.some((name) => precaches.includes(name));
}

export type PosServiceWorkerCleanup = {
  unregistered: number;
  cachesCleared: number;
  /** Registrations and caches that were not verified POS-owned and were preserved. */
  preservedRegistrations: number;
  preservedCaches: number;
};

type CleanupTarget = {
  location: { origin: string };
  navigator: Navigator | { serviceWorker?: Pick<ServiceWorkerContainer, "getRegistrations"> };
  caches?: Pick<CacheStorage, "keys" | "delete">;
};

/**
 * Remove only POS-owned service workers and caches from this origin.
 * IndexedDB, localStorage and every foreign registration or cache are untouched.
 */
export async function clearPosOwnedServiceWorkerState(
  target: CleanupTarget,
): Promise<PosServiceWorkerCleanup> {
  const origin = target.location.origin;
  const cacheNames = target.caches ? await target.caches.keys() : [];
  const result: PosServiceWorkerCleanup = {
    unregistered: 0,
    cachesCleared: 0,
    preservedRegistrations: 0,
    preservedCaches: 0,
  };

  const container =
    "serviceWorker" in target.navigator ? target.navigator.serviceWorker : undefined;
  if (container) {
    const registrations = (await container.getRegistrations()) as readonly RegistrationLike[];
    for (const registration of registrations) {
      if (!isVerifiedPosRegistration(registration, origin, cacheNames)) {
        result.preservedRegistrations += 1;
        continue;
      }
      if (await registration.unregister()) {
        result.unregistered += 1;
      }
    }
  }

  if (target.caches) {
    for (const name of cacheNames) {
      if (!isPosOwnedCacheName(name, origin)) {
        result.preservedCaches += 1;
        continue;
      }
      if (await target.caches.delete(name)) {
        result.cachesCleared += 1;
      }
    }
  }

  return result;
}
