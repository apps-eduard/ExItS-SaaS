import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { openDB } from "idb";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  OFFLINE_DB_UPGRADE_BLOCKED_EVENT,
  OFFLINE_DB_VERSION_CHANGE_EVENT,
  OFFLINE_REQUIRED_STORES,
  OfflineDatabaseNewerThanAppError,
  openOfflineDatabase,
  organizationScopeKey,
} from "@/offline/db";
import { listOutbox } from "@/offline/outbox";
import { OFFLINE_SCHEMA_VERSION } from "@/offline/types";

const scopeKey = organizationScopeKey({
  userId: "user-b6",
  organizationId: "11111111-1111-4111-8111-111111111111",
  branchId: "22222222-2222-4222-8222-222222222222",
  installationDeviceId: "33333333-3333-4333-8333-333333333333",
});
const name = `exits-offline-Organization-${scopeKey}`;

const queuedOperation = {
  operationId: "queued-op",
  queueState: "Pending",
  createdAt: "2026-12-22T00:00:00Z",
  dependsOnOperationId: null,
};

function createStore(db: IDBDatabase, store: string) {
  if (store === "outbox") {
    const outbox = db.createObjectStore("outbox", { keyPath: "operationId" });
    outbox.createIndex("byState", "queueState");
    outbox.createIndex("byCreatedAt", "createdAt");
    outbox.createIndex("byDependsOn", "dependsOnOperationId");
    return;
  }
  db.createObjectStore(store, { keyPath: store === "meta" ? "key" : "id" });
}

/** Stand up a database a newer app version already upgraded, with one queued operation. */
async function seedNewerDatabase(stores: readonly string[]) {
  const newer = await openDB(name, OFFLINE_SCHEMA_VERSION + 1, {
    upgrade(db) {
      for (const store of stores) {
        createStore(db as unknown as IDBDatabase, store);
      }
    },
  });
  await newer.put("outbox", queuedOperation);
  newer.close();
}

const events: string[] = [];
const record = (event: Event) => events.push(event.type);

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  events.length = 0;
  window.addEventListener(OFFLINE_DB_UPGRADE_BLOCKED_EVENT, record);
  window.addEventListener(OFFLINE_DB_VERSION_CHANGE_EVENT, record);
});

afterEach(() => {
  window.removeEventListener(OFFLINE_DB_UPGRADE_BLOCKED_EVENT, record);
  window.removeEventListener(OFFLINE_DB_VERSION_CHANGE_EVENT, record);
});

describe("B6 offline database rollback", () => {
  it("opens a database upgraded by a newer version without downgrading or losing queued work", async () => {
    await seedNewerDatabase([...OFFLINE_REQUIRED_STORES, "futureStore"]);

    const db = await openOfflineDatabase("Organization", scopeKey);

    expect(db.version).toBe(OFFLINE_SCHEMA_VERSION + 1);
    expect([...db.objectStoreNames]).toContain("futureStore");
    expect((await listOutbox(db)).map((row) => row.operationId)).toEqual(["queued-op"]);
    db.close();
  });

  it("fails closed, without deleting anything, when a newer database lacks a store this version needs", async () => {
    await seedNewerDatabase(["meta", "outbox"]);

    const failure = await openOfflineDatabase("Organization", scopeKey).catch(
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OfflineDatabaseNewerThanAppError);
    expect((failure as OfflineDatabaseNewerThanAppError).missingStores).toContain("customers");

    const listed = await indexedDB.databases();
    expect(listed.map((info) => info.name)).toContain(name);
    const reopened = await openDB(name);
    expect(reopened.version).toBe(OFFLINE_SCHEMA_VERSION + 1);
    expect(await reopened.get("outbox", "queued-op")).toMatchObject({ operationId: "queued-op" });
    reopened.close();
  });
});

describe("B6 offline database upgrades across tabs", () => {
  it("reports a blocked upgrade and completes once the older tab lets go", async () => {
    const olderTab = await openDB(name, OFFLINE_SCHEMA_VERSION - 1, {
      upgrade(db) {
        createStore(db as unknown as IDBDatabase, "outbox");
      },
    });
    await olderTab.put("outbox", queuedOperation);

    const opening = openOfflineDatabase("Organization", scopeKey);
    await expect
      .poll(() => events.includes(OFFLINE_DB_UPGRADE_BLOCKED_EVENT), { timeout: 2000 })
      .toBe(true);

    olderTab.close();
    const db = await opening;
    expect(db.version).toBe(OFFLINE_SCHEMA_VERSION);
    expect((await listOutbox(db)).map((row) => row.operationId)).toEqual(["queued-op"]);
    db.close();
  });

  it("closes its connection when a newer tab upgrades, so that upgrade is not blocked", async () => {
    const db = await openOfflineDatabase("Organization", scopeKey);
    await db.put("outbox", queuedOperation as never);

    const newerTab = await openDB(name, OFFLINE_SCHEMA_VERSION + 1);

    expect(events).toContain(OFFLINE_DB_VERSION_CHANGE_EVENT);
    expect(newerTab.version).toBe(OFFLINE_SCHEMA_VERSION + 1);
    expect(await newerTab.get("outbox", "queued-op")).toMatchObject({ operationId: "queued-op" });
    newerTab.close();
  });
});
