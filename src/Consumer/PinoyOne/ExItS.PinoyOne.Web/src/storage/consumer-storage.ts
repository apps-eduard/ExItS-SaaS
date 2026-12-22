/**
 * Pinoy One browser storage (Stage B6).
 *
 * Every key Pinoy One writes lives under the `pinoy-one.` namespace with a version suffix and is
 * declared here. Pinoy One is online-only (PERS-WEB-ONLINE-ONLY-01): it keeps preferences, short
 * navigation state and a per-account cart in Web Storage, never opens IndexedDB, never queues
 * writes and never asks for persistent storage. Business storage (POS databases, seller outboxes,
 * organization or cashier state) is never read, written or cleared from here.
 */

export const CONSUMER_STORAGE_NAMESPACE = "pinoy-one";

export type ConsumerStorageArea = "local" | "session";

/**
 * - `device`: preferences that belong to the browser, not to an account.
 * - `account`: private data keyed by the signed-in account id.
 * - `session`: private navigation and checkout state for the signed-in account in this tab;
 *   cleared on sign-out, session expiry and account change.
 * - `intent`: what a signed-out visitor asked for before signing in; survives sign-in and is
 *   cleared on sign-out and session expiry.
 */
export type ConsumerStorageScope = "device" | "account" | "session" | "intent";

export type ConsumerStorageEntry = {
  /** Exact key, or the prefix when `prefix` is true. */
  readonly key: string;
  readonly area: ConsumerStorageArea;
  readonly scope: ConsumerStorageScope;
  readonly prefix?: true;
  /** Pre-B6 keys (or prefixes) moved to `key` once on startup. Local storage only. */
  readonly legacy?: readonly string[];
};

export const CONSUMER_STORAGE = {
  uiPreferences: {
    key: "pinoy-one.ui-preferences.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.pos-client.ui-preferences.v1"],
  },
  rememberMe: {
    key: "pinoy-one.auth.remember-me.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.pos-client.auth.remember-me.v1"],
  },
  rememberedUsername: {
    key: "pinoy-one.auth.remembered-username.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.pos-client.auth.remembered-username.v1"],
  },
  pendingRemoteLogout: {
    key: "pinoy-one.session.pending-remote-logout.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.pos-client.pending-remote-logout.v1"],
  },
  installPrompt: {
    key: "pinoy-one.pwa.install-prompt.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.pwa.installPrompt"],
  },
  tableLayout: {
    key: "pinoy-one.table-layout.v1:",
    area: "local",
    scope: "device",
    prefix: true,
    legacy: ["exits-ent-table-layout:"],
  },
  receiptDocumentSettings: {
    key: "pinoy-one.receipt-document-settings.v1:",
    area: "local",
    scope: "device",
    prefix: true,
    legacy: ["exits.pos.document-settings.v1:"],
  },
  designStudio: {
    key: "pinoy-one.design-studio.v1",
    area: "local",
    scope: "device",
    legacy: ["exits.design-studio.v1"],
  },
  guide: {
    key: "pinoy-one.guide.v1:",
    area: "local",
    scope: "account",
    prefix: true,
    legacy: ["exits.personal.guide.v1:"],
  },
  cart: {
    key: "pinoy-one.cart.v1:",
    area: "local",
    scope: "account",
    prefix: true,
    legacy: ["exits.personal.cart.v1:"],
  },
  connectIntentLocal: {
    key: "pinoy-one.connect-intent.v1",
    area: "local",
    scope: "intent",
    legacy: ["exits.personal.connectIntent"],
  },
  connectIntentSession: { key: "pinoy-one.connect-intent.v1", area: "session", scope: "intent" },
  storeAcquisition: { key: "pinoy-one.store-intent.v1", area: "session", scope: "intent" },
  pendingSubscriptionCheckout: {
    key: "pinoy-one.pending-subscription-checkout.v1",
    area: "session",
    scope: "intent",
  },
  sessionAccount: { key: "pinoy-one.session.account.v1", area: "session", scope: "session" },
  smartBack: {
    key: "pinoy-one.nav.return-to.v1:",
    area: "session",
    scope: "session",
    prefix: true,
  },
  notificationsReturn: {
    key: "pinoy-one.nav.notifications-return.v1",
    area: "session",
    scope: "session",
  },
  preferencesReturn: {
    key: "pinoy-one.nav.preferences-return.v1",
    area: "session",
    scope: "session",
  },
  listState: { key: "pinoy-one.list-state.v1:", area: "session", scope: "session", prefix: true },
  scroll: { key: "pinoy-one.scroll.v1:", area: "session", scope: "session", prefix: true },
  merchantShopUi: {
    key: "pinoy-one.merchant-shop-ui.v1:",
    area: "session",
    scope: "session",
    prefix: true,
  },
  checkoutPlaceIntent: {
    key: "pinoy-one.checkout-place-intent.v1:",
    area: "session",
    scope: "session",
    prefix: true,
  },
  hostedCheckoutResume: {
    key: "pinoy-one.hosted-checkout-resume.v1:",
    area: "session",
    scope: "session",
    prefix: true,
  },
  devServiceWorkerCleared: {
    key: "pinoy-one.pwa.dev-sw-cleared.v1",
    area: "session",
    scope: "device",
  },
} as const satisfies Record<string, ConsumerStorageEntry>;

export type ConsumerStorageName = keyof typeof CONSUMER_STORAGE;

export function consumerStorageKey(name: ConsumerStorageName, suffix?: string): string {
  const entry: ConsumerStorageEntry = CONSUMER_STORAGE[name];
  return entry.prefix ? `${entry.key}${suffix ?? ""}` : entry.key;
}

/**
 * Storage for this area, or null when the browser denies it (blocked cookies, some private
 * modes, sandboxed frames). Reading `window.localStorage` itself can throw.
 */
export function consumerStorage(area: ConsumerStorageArea): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const storage = area === "local" ? window.localStorage : window.sessionStorage;
    return storage ?? null;
  } catch {
    return null;
  }
}

export type ConsumerStorageWrite =
  { ok: true } | { ok: false; reason: "unavailable" | "quota" | "denied" };

export function isQuotaExceededError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const { name, code } = error as { name?: unknown; code?: unknown };
  return (
    name === "QuotaExceededError" ||
    name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    code === 22 ||
    code === 1014
  );
}

export function readConsumerItem(area: ConsumerStorageArea, key: string): string | null {
  const storage = consumerStorage(area);
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

/** Never throws. A full store fails this write only; the app keeps working in memory. */
export function writeConsumerItem(
  area: ConsumerStorageArea,
  key: string,
  value: string,
): ConsumerStorageWrite {
  const storage = consumerStorage(area);
  if (!storage) {
    return { ok: false, reason: "unavailable" };
  }
  try {
    storage.setItem(key, value);
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: isQuotaExceededError(error) ? "quota" : "denied" };
  }
}

export function removeConsumerItem(area: ConsumerStorageArea, key: string): void {
  const storage = consumerStorage(area);
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(key);
  } catch {
    // Denied storage has nothing of ours to remove.
  }
}

function storageKeys(storage: Storage): string[] {
  const keys: string[] = [];
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key !== null) {
        keys.push(key);
      }
    }
  } catch {
    return [];
  }
  return keys;
}

function entryMatches(entry: ConsumerStorageEntry, key: string): boolean {
  return entry.prefix ? key.startsWith(entry.key) : key === entry.key;
}

/** True when the key is declared by Pinoy One. Anything else on this origin is left alone. */
export function isConsumerStorageKey(key: string): boolean {
  return Object.values(CONSUMER_STORAGE).some((entry: ConsumerStorageEntry) =>
    entryMatches(entry, key),
  );
}

/**
 * Moves pre-B6 local keys into the `pinoy-one.` namespace once. A value already stored under the
 * new key wins; the legacy copy is removed either way. Only keys Pinoy One itself wrote before B6
 * are touched.
 */
export function migrateLegacyConsumerStorage(): number {
  const storage = consumerStorage("local");
  if (!storage) {
    return 0;
  }
  let moved = 0;
  const keys = storageKeys(storage);
  for (const entry of Object.values(CONSUMER_STORAGE) as ConsumerStorageEntry[]) {
    if (entry.area !== "local" || !entry.legacy) {
      continue;
    }
    for (const legacy of entry.legacy) {
      const legacyKeys = entry.prefix
        ? keys.filter((key) => key.startsWith(legacy))
        : keys.filter((key) => key === legacy);
      for (const legacyKey of legacyKeys) {
        const target = entry.prefix ? `${entry.key}${legacyKey.slice(legacy.length)}` : entry.key;
        try {
          const value = storage.getItem(legacyKey);
          if (value !== null && storage.getItem(target) === null) {
            storage.setItem(target, value);
            moved += 1;
          }
          storage.removeItem(legacyKey);
        } catch {
          // Quota or denial: keep the legacy value; the next start tries again.
        }
      }
    }
  }
  return moved;
}

export type ConsumerStorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const pageMemory: Record<ConsumerStorageArea, Map<string, string>> = {
  local: new Map(),
  session: new Map(),
};

/**
 * Storage that never throws. When the browser refuses a write (storage denied or full) the value
 * is kept in page memory only, so a flow in progress (for example a checkout retry that must reuse
 * its client order id) still behaves the same until the page closes. Nothing is persisted.
 */
export function safeConsumerStorage(area: ConsumerStorageArea): ConsumerStorageLike {
  const memory = pageMemory[area];
  return {
    getItem: (key) => memory.get(key) ?? readConsumerItem(area, key),
    setItem: (key, value) => {
      if (writeConsumerItem(area, key, value).ok) {
        memory.delete(key);
      } else {
        memory.set(key, value);
      }
    },
    removeItem: (key) => {
      memory.delete(key);
      removeConsumerItem(area, key);
    },
  };
}

function clearScopes(scopes: readonly ConsumerStorageScope[]): void {
  for (const area of ["local", "session"] as const) {
    const entries = (Object.values(CONSUMER_STORAGE) as ConsumerStorageEntry[]).filter(
      (entry) => entry.area === area && scopes.includes(entry.scope),
    );
    for (const key of [...pageMemory[area].keys()]) {
      if (entries.some((entry) => entryMatches(entry, key))) {
        pageMemory[area].delete(key);
      }
    }
    const storage = consumerStorage(area);
    if (!storage) {
      continue;
    }
    for (const key of storageKeys(storage)) {
      if (entries.some((entry) => entryMatches(entry, key))) {
        try {
          storage.removeItem(key);
        } catch {
          // ignore
        }
      }
    }
  }
}

/** Sign-out and session expiry: drop this tab's private state and any pre-sign-in intents. */
export function clearConsumerSignedOutState(): void {
  clearScopes(["session", "intent"]);
}

/**
 * Records the account signed in to this tab. When a different account signs in, the previous
 * account's tab state is dropped first; pre-sign-in intents belong to the new visitor and stay.
 * Returns true when the account changed.
 */
export function adoptConsumerSessionAccount(userId: string): boolean {
  const id = userId.trim();
  if (!id) {
    return false;
  }
  const key = consumerStorageKey("sessionAccount");
  const previous = readConsumerItem("session", key);
  const changed = previous !== null && previous !== id;
  if (changed) {
    clearScopes(["session"]);
  }
  writeConsumerItem("session", key, id);
  return changed;
}

/** True when an account signed in to this tab earlier, including before a reload. */
export function hasConsumerSessionAccount(): boolean {
  return readConsumerItem("session", consumerStorageKey("sessionAccount")) !== null;
}
