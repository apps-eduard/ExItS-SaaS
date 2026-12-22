import { CHECKOUT_RECOVERY_DB_NAME } from "@/features/checkout/checkout-recovery-journal";

/**
 * Browser storage owned by Pinoy Business POS (B6). Browsers isolate storage by origin, and the
 * POS runs on its own host, so these names cannot collide with Pinoy One there. The registry still
 * matters where an origin is shared — the legacy combined client, a production cutover onto the
 * same host, or local tools — so POS code only touches what it owns.
 *
 * The `exits.pos-client.` and `exits-offline-Organization-` names are inherited from the combined
 * client on purpose: keeping them lets a cutover on the same origin keep the installation device
 * id, offline grants, wrapped keys and queued operations.
 */
export const POS_LOCAL_STORAGE_PREFIXES = ["exits.pos-client.", "exits.pos."] as const;

/** Older un-prefixed keys the Business runtime still reads and writes. */
export const POS_LEGACY_STORAGE_KEYS = [
  "exits.uiStandards.sections.v1",
  "exits.pendingSubscriptionCheckout",
  "exits.preferences.returnTo",
  "exits.postSubscriptionOnboarding",
  "exits-input-global-default",
  "exits-select-global-default",
  "exits-table-header-global-default",
  "exits-table-footer-global-default",
] as const;

/** Per-destination return paths kept in sessionStorage by smart back navigation. */
export const POS_SESSION_STORAGE_SMART_BACK_PREFIX = "exits.smartBack.returnTo:" as const;

/** Organization offline stores: `exits-offline-Organization-<user>:<org>:<branch>:<installation>`. */
export const POS_OFFLINE_DB_PREFIX = "exits-offline-Organization-" as const;

/** Personal offline stores written by the legacy combined client. Never opened or deleted here. */
export const LEGACY_PERSONAL_OFFLINE_DB_PREFIX = "exits-offline-Personal-" as const;

export const POS_INDEXED_DB_NAMES = [CHECKOUT_RECOVERY_DB_NAME] as const;

export type IndexedDbOwnership = "pos" | "legacy-personal" | "foreign";

export function classifyIndexedDbName(name: string): IndexedDbOwnership {
  if (name.startsWith(POS_OFFLINE_DB_PREFIX)) {
    return "pos";
  }
  if ((POS_INDEXED_DB_NAMES as readonly string[]).includes(name)) {
    return "pos";
  }
  if (name.startsWith(LEGACY_PERSONAL_OFFLINE_DB_PREFIX)) {
    return "legacy-personal";
  }
  return "foreign";
}

export function isPosOwnedStorageKey(key: string): boolean {
  return (
    POS_LOCAL_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix)) ||
    (POS_LEGACY_STORAGE_KEYS as readonly string[]).includes(key) ||
    key.startsWith(POS_SESSION_STORAGE_SMART_BACK_PREFIX)
  );
}
