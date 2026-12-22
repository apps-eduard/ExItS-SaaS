import { classifyIndexedDbName } from "@/storage/pos-storage-ownership";

/**
 * Browser storage health for the POS (B6). Browsers may evict site data under storage pressure
 * unless persistence is granted, and even granted persistence ends when the user clears site
 * data. Nothing here makes local storage permanent; the server stays the record of every sale.
 */
export type PosStorageHealth = {
  indexedDb: "available" | "unavailable";
  localStorage: "available" | "unavailable";
  /** `null` when the browser does not report an estimate. */
  usageBytes: number | null;
  quotaBytes: number | null;
  /** Less than 10% or less than 10 MB of quota left. */
  lowQuota: boolean;
  persistence: "persisted" | "best-effort" | "unsupported";
  /** `null` when the browser cannot list databases (for example older Firefox). */
  databases: { pos: number; legacyPersonal: number; foreign: number } | null;
};

type StorageManagerLike = Pick<StorageManager, "estimate" | "persisted" | "persist">;

export type StorageHealthEnvironment = {
  indexedDB?: Pick<IDBFactory, "databases"> | null;
  localStorage?: Pick<Storage, "setItem" | "removeItem"> | null;
  storage?: Partial<StorageManagerLike> | null;
};

const LOW_QUOTA_RATIO = 0.1;
const LOW_QUOTA_BYTES = 10 * 1024 * 1024;
const PROBE_KEY = "exits.pos-client.storage-probe.v1";

function defaultEnvironment(): StorageHealthEnvironment {
  if (typeof window === "undefined") {
    return {};
  }
  let local: Storage | null = null;
  try {
    local = window.localStorage;
  } catch {
    local = null;
  }
  return {
    indexedDB: typeof indexedDB === "undefined" ? null : indexedDB,
    localStorage: local,
    storage: typeof navigator !== "undefined" ? (navigator.storage ?? null) : null,
  };
}

function localStorageWritable(local: StorageHealthEnvironment["localStorage"]): boolean {
  if (!local) {
    return false;
  }
  try {
    local.setItem(PROBE_KEY, "1");
    local.removeItem(PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

export async function readPosStorageHealth(
  env: StorageHealthEnvironment = defaultEnvironment(),
): Promise<PosStorageHealth> {
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;
  if (env.storage?.estimate) {
    try {
      const estimate = await env.storage.estimate();
      usageBytes = typeof estimate.usage === "number" ? estimate.usage : null;
      quotaBytes = typeof estimate.quota === "number" ? estimate.quota : null;
    } catch {
      // Estimates are advisory; a failure leaves them unknown.
    }
  }
  const remaining =
    usageBytes !== null && quotaBytes !== null ? Math.max(0, quotaBytes - usageBytes) : null;
  const lowQuota =
    remaining !== null &&
    quotaBytes !== null &&
    (remaining < LOW_QUOTA_BYTES || remaining < quotaBytes * LOW_QUOTA_RATIO);

  let persistence: PosStorageHealth["persistence"] = "unsupported";
  if (env.storage?.persisted) {
    try {
      persistence = (await env.storage.persisted()) ? "persisted" : "best-effort";
    } catch {
      persistence = "unsupported";
    }
  }

  let databases: PosStorageHealth["databases"] = null;
  if (env.indexedDB && typeof env.indexedDB.databases === "function") {
    try {
      const listed = await env.indexedDB.databases();
      databases = { pos: 0, legacyPersonal: 0, foreign: 0 };
      for (const info of listed) {
        if (!info.name) {
          continue;
        }
        const ownership = classifyIndexedDbName(info.name);
        if (ownership === "pos") {
          databases.pos += 1;
        } else if (ownership === "legacy-personal") {
          databases.legacyPersonal += 1;
        } else {
          databases.foreign += 1;
        }
      }
    } catch {
      databases = null;
    }
  }

  return {
    indexedDb: env.indexedDB ? "available" : "unavailable",
    localStorage: localStorageWritable(env.localStorage) ? "available" : "unavailable",
    usageBytes,
    quotaBytes,
    lowQuota,
    persistence,
    databases,
  };
}

export type PersistenceRequestResult = "granted" | "denied" | "already" | "unsupported" | "skipped";

let persistenceRequest: Promise<PersistenceRequestResult> | null = null;

function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    if (window.matchMedia?.("(display-mode: standalone)").matches) {
      return true;
    }
  } catch {
    // matchMedia may be missing in tests.
  }
  return Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

/**
 * Ask once per tab for persistent storage, and only when it protects something: an installed POS
 * terminal, or a checkout whose outcome the server has not yet confirmed. A denial is normal and
 * changes nothing; the app keeps working on best-effort storage.
 */
export function requestPersistentStorageIfJustified(
  reason: { installed?: boolean; hasUnresolvedCheckout?: boolean },
  storage: Partial<StorageManagerLike> | null = typeof navigator !== "undefined"
    ? (navigator.storage ?? null)
    : null,
): Promise<PersistenceRequestResult> {
  const justified = Boolean(
    reason.hasUnresolvedCheckout || (reason.installed ?? isStandaloneDisplay()),
  );
  if (!justified) {
    return Promise.resolve("skipped");
  }
  if (persistenceRequest) {
    return persistenceRequest;
  }
  persistenceRequest = (async (): Promise<PersistenceRequestResult> => {
    if (!storage?.persist || !storage.persisted) {
      return "unsupported";
    }
    try {
      if (await storage.persisted()) {
        return "already";
      }
      return (await storage.persist()) ? "granted" : "denied";
    } catch {
      return "denied";
    }
  })();
  return persistenceRequest;
}

/** @internal Tests only. */
export function resetPersistentStorageRequestForTests(): void {
  persistenceRequest = null;
}
