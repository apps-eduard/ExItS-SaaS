import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import {
  OFFLINE_SCHEMA_VERSION,
  OFFLINE_SCOPE_KIND_META_KEY,
  type CachedCatalogCategoryRecord,
  type CachedCatalogProductRecord,
  type CachedCustomerCreditRecord,
  type CachedCustomerRecord,
  type CachedOfflinePriceAuthorityRecord,
  type CachedPersonalContactRecord,
  type CachedPersonalEntryRecord,
  type CachedPersonalRelationshipRecord,
  type CachedPersonalTodoRecord,
  type OfflineOperationRecord,
  type OfflineScopeKind,
  type SellReadinessSnapshotRecord,
} from "@/offline/types";

export type OfflineMetaRecord = {
  key: string;
  value: string;
};

interface OfflineDbSchema extends DBSchema {
  meta: {
    key: string;
    value: OfflineMetaRecord;
  };
  outbox: {
    key: string;
    value: OfflineOperationRecord;
    indexes: {
      byState: string;
      byCreatedAt: string;
      byDependsOn: string;
    };
  };
  entityMap: {
    key: string;
    value: {
      mapKey: string;
      localId: string;
      serverId: string | null;
      entityType: string;
    };
  };
  catalogProducts: {
    key: string;
    value: CachedCatalogProductRecord;
  };
  catalogCategories: {
    key: string;
    value: CachedCatalogCategoryRecord;
  };
  priceAuthorities: {
    key: string;
    value: CachedOfflinePriceAuthorityRecord;
    indexes: {
      byProduct: string;
    };
  };
  sellReadiness: {
    key: string;
    value: SellReadinessSnapshotRecord;
  };
  customers: {
    key: string;
    value: CachedCustomerRecord;
    indexes: {
      byStatus: string;
    };
  };
  customerCredit: {
    key: string;
    value: CachedCustomerCreditRecord;
  };
  personalContacts: {
    key: string;
    value: CachedPersonalContactRecord;
  };
  personalRelationships: {
    key: string;
    value: CachedPersonalRelationshipRecord;
    indexes: {
      byPerspective: string;
    };
  };
  personalEntries: {
    key: string;
    value: CachedPersonalEntryRecord;
    indexes: {
      byRelationship: string;
    };
  };
  personalTodos: {
    key: string;
    value: CachedPersonalTodoRecord;
    indexes: {
      byStatus: string;
    };
  };
}

export type OfflineDb = IDBPDatabase<OfflineDbSchema>;

function databaseName(scope: OfflineScopeKind, scopeKey: string): string {
  // Separate DBs per Personal user vs Organization context — never share.
  // The schema version stays out of the name so a schema bump upgrades the existing database
  // instead of orphaning already queued money operations under an unreachable name.
  return `exits-offline-${scope}-${scopeKey}`;
}

/**
 * The browser session snapshot does not carry the selected AccountProfile id, and a Personal
 * identity has at most one active Personal profile, so the account-class name is the honest
 * discriminator here. It still separates a Personal store from every Organization store, and one
 * Personal user from another.
 */
export const PERSONAL_PROFILE_SCOPE_DISCRIMINATOR = "Personal" as const;

export function personalScopeKey(
  userId: string,
  accountProfileId: string = PERSONAL_PROFILE_SCOPE_DISCRIMINATOR,
): string {
  return `${userId}:${accountProfileId}`;
}

export function organizationScopeKey(input: {
  userId: string;
  organizationId: string;
  branchId: string;
  installationDeviceId: string;
}): string {
  return `${input.userId}:${input.organizationId}:${input.branchId}:${input.installationDeviceId}`;
}

/** Every store the current code reads or writes. A rollback may open a newer database only if all exist. */
export const OFFLINE_REQUIRED_STORES = [
  "meta",
  "outbox",
  "entityMap",
  "catalogProducts",
  "catalogCategories",
  "priceAuthorities",
  "sellReadiness",
  "customers",
  "customerCredit",
  "personalContacts",
  "personalRelationships",
  "personalEntries",
  "personalTodos",
] as const;

/** Window events so the shell can explain a stalled or superseded local database. */
export const OFFLINE_DB_UPGRADE_BLOCKED_EVENT = "exits-pos:offline-db-upgrade-blocked";
export const OFFLINE_DB_VERSION_CHANGE_EVENT = "exits-pos:offline-db-version-change";

/**
 * The database on this device was upgraded by a newer app version and is missing a store this
 * version needs. Raised instead of deleting or downgrading, so queued rows survive a rollback.
 */
export class OfflineDatabaseNewerThanAppError extends Error {
  readonly code = "offline_db.newer_than_app" as const;

  constructor(
    readonly databaseName: string,
    readonly missingStores: readonly string[],
  ) {
    super(`Local database ${databaseName} was created by a newer app version.`);
    this.name = "OfflineDatabaseNewerThanAppError";
  }
}

function dispatchOfflineDbEvent(type: string, databaseName: string): void {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
    return;
  }
  window.dispatchEvent(new CustomEvent(type, { detail: { databaseName } }));
}

function isVersionError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "VersionError"
  );
}

/**
 * Rollback path: an older app opens a database a newer app already upgraded. Open it at its
 * current version without upgrading and continue only when every store this code uses exists.
 */
async function openNewerDatabaseForRollback(name: string): Promise<OfflineDb> {
  const db = await openDB<OfflineDbSchema>(name, undefined, {
    blocking() {
      db.close();
      forgetSharedConnection(name);
      dispatchOfflineDbEvent(OFFLINE_DB_VERSION_CHANGE_EVENT, name);
    },
    terminated() {
      forgetSharedConnection(name);
    },
  });
  const missing = OFFLINE_REQUIRED_STORES.filter((store) => !db.objectStoreNames.contains(store));
  if (missing.length > 0) {
    db.close();
    throw new OfflineDatabaseNewerThanAppError(name, missing);
  }
  return db;
}

export async function openOfflineDatabase(
  scope: OfflineScopeKind,
  scopeKey: string,
): Promise<OfflineDb> {
  const name = databaseName(scope, scopeKey);
  let db: OfflineDb;
  try {
    db = await openCurrentOfflineDatabase(name);
  } catch (error) {
    if (!isVersionError(error)) {
      throw error;
    }
    db = await openNewerDatabaseForRollback(name);
  }

  // Recorded so a Personal-domain write can prove it is not standing in an Organization store.
  const stamped = await db.get("meta", OFFLINE_SCOPE_KIND_META_KEY);
  if (stamped?.value !== scope) {
    await db.put("meta", { key: OFFLINE_SCOPE_KIND_META_KEY, value: scope });
  }
  return db;
}

async function openCurrentOfflineDatabase(name: string): Promise<OfflineDb> {
  const db: OfflineDb = await openDB<OfflineDbSchema>(name, OFFLINE_SCHEMA_VERSION, {
    blocked() {
      // Another tab still holds the previous version open; the upgrade waits for it.
      dispatchOfflineDbEvent(OFFLINE_DB_UPGRADE_BLOCKED_EVENT, name);
    },
    blocking() {
      // A newer tab wants to upgrade. Close so it can proceed; the next open reconnects.
      db.close();
      forgetSharedConnection(name);
      dispatchOfflineDbEvent(OFFLINE_DB_VERSION_CHANGE_EVENT, name);
    },
    terminated() {
      forgetSharedConnection(name);
    },
    upgrade(db) {
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("outbox")) {
        const outbox = db.createObjectStore("outbox", { keyPath: "operationId" });
        outbox.createIndex("byState", "queueState");
        outbox.createIndex("byCreatedAt", "createdAt");
        outbox.createIndex("byDependsOn", "dependsOnOperationId");
      }
      if (!db.objectStoreNames.contains("entityMap")) {
        db.createObjectStore("entityMap", { keyPath: "mapKey" });
      }
      if (!db.objectStoreNames.contains("catalogProducts")) {
        db.createObjectStore("catalogProducts", { keyPath: "productId" });
      }
      if (!db.objectStoreNames.contains("catalogCategories")) {
        db.createObjectStore("catalogCategories", { keyPath: "categoryId" });
      }
      if (!db.objectStoreNames.contains("priceAuthorities")) {
        const authorities = db.createObjectStore("priceAuthorities", { keyPath: "leaseKey" });
        authorities.createIndex("byProduct", "productId");
      }
      if (!db.objectStoreNames.contains("sellReadiness")) {
        db.createObjectStore("sellReadiness", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("customers")) {
        const customers = db.createObjectStore("customers", { keyPath: "customerId" });
        customers.createIndex("byStatus", "status");
      }
      if (!db.objectStoreNames.contains("customerCredit")) {
        db.createObjectStore("customerCredit", { keyPath: "customerId" });
      }
      if (!db.objectStoreNames.contains("personalContacts")) {
        db.createObjectStore("personalContacts", { keyPath: "contactId" });
      }
      if (!db.objectStoreNames.contains("personalRelationships")) {
        const relationships = db.createObjectStore("personalRelationships", {
          keyPath: "relationshipId",
        });
        relationships.createIndex("byPerspective", "perspective");
      }
      if (!db.objectStoreNames.contains("personalEntries")) {
        const entries = db.createObjectStore("personalEntries", { keyPath: "entryId" });
        entries.createIndex("byRelationship", "relationshipId");
      }
      if (!db.objectStoreNames.contains("personalTodos")) {
        const todos = db.createObjectStore("personalTodos", { keyPath: "todoId" });
        todos.createIndex("byStatus", "status");
      }
    },
  });
  return db;
}

/**
 * Personal Utang and To-do rows must never land in an Organization database, and Business
 * customer rows must never land in a Personal one. The scope is stamped in `meta` at open time,
 * so any writer can fail closed instead of trusting its caller.
 */
export async function assertOfflineScope(db: OfflineDb, expected: OfflineScopeKind): Promise<void> {
  const stamped = await getMeta(db, OFFLINE_SCOPE_KIND_META_KEY);
  if (stamped !== expected) {
    throw new Error(
      `Offline scope mismatch: this database is "${stamped ?? "unstamped"}", not "${expected}".`,
    );
  }
}

const sharedConnections = new Map<string, Promise<OfflineDb>>();

function forgetSharedConnection(name: string): void {
  sharedConnections.delete(name);
}

/**
 * One connection per scope for the lifetime of the tab.
 * Screens must not close a database the Connection & Sync shell is still reading.
 */
export function openSharedOfflineDatabase(
  scope: OfflineScopeKind,
  scopeKey: string,
): Promise<OfflineDb> {
  const name = databaseName(scope, scopeKey);
  const existing = sharedConnections.get(name);
  if (existing) {
    return existing;
  }
  const opening = openOfflineDatabase(scope, scopeKey).catch((error: unknown) => {
    sharedConnections.delete(name);
    throw error;
  });
  sharedConnections.set(name, opening);
  return opening;
}

export async function putMeta(db: OfflineDb, key: string, value: string): Promise<void> {
  await db.put("meta", { key, value });
}

export async function getMeta(db: OfflineDb, key: string): Promise<string | null> {
  const row = await db.get("meta", key);
  return row?.value ?? null;
}
