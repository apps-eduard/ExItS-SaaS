import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readPosStorageHealth,
  requestPersistentStorageIfJustified,
  resetPersistentStorageRequestForTests,
} from "@/storage/pos-storage-health";
import { classifyIndexedDbName, isPosOwnedStorageKey } from "@/storage/pos-storage-ownership";

function memoryStorage(): Pick<Storage, "setItem" | "removeItem"> {
  const values = new Map<string, string>();
  return {
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  };
}

afterEach(() => {
  resetPersistentStorageRequestForTests();
});

describe("POS storage ownership", () => {
  it("classifies IndexedDB databases by owner", () => {
    expect(classifyIndexedDbName("exits-offline-Organization-u:o:b:d")).toBe("pos");
    expect(classifyIndexedDbName("exits-pos-checkout-recovery")).toBe("pos");
    expect(classifyIndexedDbName("exits-offline-Personal-u:Personal")).toBe("legacy-personal");
    expect(classifyIndexedDbName("pinoy-one-offline")).toBe("foreign");
  });

  it("recognises POS storage keys and nothing else", () => {
    expect(isPosOwnedStorageKey("exits.pos-client.installation-device-id.v1")).toBe(true);
    expect(isPosOwnedStorageKey("exits.pos.document-settings.v1:org")).toBe(true);
    expect(isPosOwnedStorageKey("exits.smartBack.returnTo:/sell")).toBe(true);
    expect(isPosOwnedStorageKey("exits.pinoy-one.session")).toBe(false);
    expect(isPosOwnedStorageKey("exits.personal.preferences")).toBe(false);
  });
});

describe("readPosStorageHealth", () => {
  it("reports quota, persistence and database ownership", async () => {
    const health = await readPosStorageHealth({
      indexedDB: {
        databases: async () => [
          { name: "exits-offline-Organization-a", version: 7 },
          { name: "exits-pos-checkout-recovery", version: 1 },
          { name: "exits-offline-Personal-a", version: 7 },
          { name: "other", version: 1 },
        ],
      },
      localStorage: memoryStorage(),
      storage: {
        estimate: async () => ({ usage: 95 * 1024 * 1024, quota: 100 * 1024 * 1024 }),
        persisted: async () => false,
      },
    });
    expect(health).toEqual({
      indexedDb: "available",
      localStorage: "available",
      usageBytes: 95 * 1024 * 1024,
      quotaBytes: 100 * 1024 * 1024,
      lowQuota: true,
      persistence: "best-effort",
      databases: { pos: 2, legacyPersonal: 1, foreign: 1 },
    });
  });

  it("degrades gracefully when storage APIs are missing or failing", async () => {
    const health = await readPosStorageHealth({
      indexedDB: null,
      localStorage: {
        setItem: () => {
          throw new DOMException("full", "QuotaExceededError");
        },
        removeItem: () => undefined,
      },
      storage: {
        estimate: async () => {
          throw new Error("denied");
        },
      },
    });
    expect(health).toEqual({
      indexedDb: "unavailable",
      localStorage: "unavailable",
      usageBytes: null,
      quotaBytes: null,
      lowQuota: false,
      persistence: "unsupported",
      databases: null,
    });
  });
});

describe("requestPersistentStorageIfJustified", () => {
  it("does not ask without a reason", async () => {
    const persist = vi.fn(async () => true);
    await expect(
      requestPersistentStorageIfJustified(
        { installed: false },
        { persist, persisted: async () => false },
      ),
    ).resolves.toBe("skipped");
    expect(persist).not.toHaveBeenCalled();
  });

  it("asks once while a checkout outcome is unresolved and accepts a denial", async () => {
    const persist = vi.fn(async () => false);
    const storage = { persist, persisted: async () => false };
    await expect(
      requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true }, storage),
    ).resolves.toBe("denied");
    await expect(
      requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true }, storage),
    ).resolves.toBe("denied");
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it("reports already-persisted and unsupported browsers", async () => {
    await expect(
      requestPersistentStorageIfJustified(
        { installed: true },
        { persist: vi.fn(), persisted: async () => true },
      ),
    ).resolves.toBe("already");
    resetPersistentStorageRequestForTests();
    await expect(requestPersistentStorageIfJustified({ installed: true }, null)).resolves.toBe(
      "unsupported",
    );
  });
});
