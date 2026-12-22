import { afterEach, describe, expect, it, vi } from "vitest";
import {
  adoptConsumerSessionAccount,
  clearConsumerSignedOutState,
  CONSUMER_STORAGE,
  consumerStorageKey,
  isConsumerStorageKey,
  isQuotaExceededError,
  migrateLegacyConsumerStorage,
  readConsumerItem,
  safeConsumerStorage,
  writeConsumerItem,
  type ConsumerStorageEntry,
} from "@/storage/consumer-storage";

const FOREIGN_KEYS = {
  local: [
    "exits.pos-client.offline-operating-grants.v1",
    "exits.pos-client.installation-device-id.v1",
    "pinoy-business.outbox.v1",
    "some-other-app",
  ],
  session: ["exits.pos-client.cashier-shift.v1", "pinoy-business.session.v1"],
};

function seedForeignData() {
  for (const key of FOREIGN_KEYS.local) window.localStorage.setItem(key, "foreign");
  for (const key of FOREIGN_KEYS.session) window.sessionStorage.setItem(key, "foreign");
}

function expectForeignDataIntact() {
  for (const key of FOREIGN_KEYS.local) expect(window.localStorage.getItem(key)).toBe("foreign");
  for (const key of FOREIGN_KEYS.session)
    expect(window.sessionStorage.getItem(key)).toBe("foreign");
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Pinoy One storage registry", () => {
  it("namespaces every key under pinoy-one with a version", () => {
    for (const entry of Object.values(CONSUMER_STORAGE) as ConsumerStorageEntry[]) {
      expect(entry.key).toMatch(/^pinoy-one\.[a-z0-9.-]+\.v\d+:?$/);
      expect(entry.key).not.toMatch(/pos|business|outbox|cashier|offline|organization/i);
    }
  });

  it("keeps device preferences, account data and tab state in separate scopes", () => {
    expect(CONSUMER_STORAGE.uiPreferences.scope).toBe("device");
    expect(CONSUMER_STORAGE.cart.scope).toBe("account");
    expect(CONSUMER_STORAGE.guide.scope).toBe("account");
    expect(CONSUMER_STORAGE.checkoutPlaceIntent.scope).toBe("session");
    expect(CONSUMER_STORAGE.smartBack.scope).toBe("session");
    expect(CONSUMER_STORAGE.pendingSubscriptionCheckout.scope).toBe("intent");
  });

  it("recognises only its own keys", () => {
    expect(isConsumerStorageKey(consumerStorageKey("cart", "user-1"))).toBe(true);
    expect(isConsumerStorageKey("pinoy-one.ui-preferences.v1")).toBe(true);
    for (const key of [...FOREIGN_KEYS.local, ...FOREIGN_KEYS.session]) {
      expect(isConsumerStorageKey(key)).toBe(false);
    }
  });
});

describe("legacy key migration", () => {
  it("moves pre-B6 Pinoy One keys into the pinoy-one namespace once", () => {
    window.localStorage.setItem("exits.pos-client.ui-preferences.v1", '{"theme":"dark"}');
    window.localStorage.setItem("exits.pos-client.auth.remember-me.v1", "1");
    window.localStorage.setItem("exits.personal.cart.v1:user-1", '{"version":1}');
    window.localStorage.setItem("exits-ent-table-layout:orders", "{}");
    window.localStorage.setItem("exits.pos.document-settings.v1:org-1", "{}");

    expect(migrateLegacyConsumerStorage()).toBe(5);

    expect(window.localStorage.getItem("pinoy-one.ui-preferences.v1")).toBe('{"theme":"dark"}');
    expect(window.localStorage.getItem("pinoy-one.auth.remember-me.v1")).toBe("1");
    expect(window.localStorage.getItem("pinoy-one.cart.v1:user-1")).toBe('{"version":1}');
    expect(window.localStorage.getItem("pinoy-one.table-layout.v1:orders")).toBe("{}");
    expect(window.localStorage.getItem("pinoy-one.receipt-document-settings.v1:org-1")).toBe("{}");
    expect(window.localStorage.getItem("exits.pos-client.ui-preferences.v1")).toBeNull();
    expect(window.localStorage.getItem("exits.personal.cart.v1:user-1")).toBeNull();
    expect(migrateLegacyConsumerStorage()).toBe(0);
  });

  it("keeps a newer value and drops the legacy copy", () => {
    window.localStorage.setItem("pinoy-one.ui-preferences.v1", '{"theme":"light"}');
    window.localStorage.setItem("exits.pos-client.ui-preferences.v1", '{"theme":"dark"}');
    migrateLegacyConsumerStorage();
    expect(window.localStorage.getItem("pinoy-one.ui-preferences.v1")).toBe('{"theme":"light"}');
    expect(window.localStorage.getItem("exits.pos-client.ui-preferences.v1")).toBeNull();
  });

  it("never touches Business storage on the same origin", () => {
    seedForeignData();
    migrateLegacyConsumerStorage();
    expectForeignDataIntact();
  });
});

describe("account boundaries", () => {
  function seedTabState() {
    window.sessionStorage.setItem(consumerStorageKey("checkoutPlaceIntent", "org-1"), "{}");
    window.sessionStorage.setItem(consumerStorageKey("smartBack", "/personal/utang"), "/x");
    window.sessionStorage.setItem(consumerStorageKey("merchantShopUi", "org-1"), "{}");
    window.sessionStorage.setItem(consumerStorageKey("pendingSubscriptionCheckout"), "{}");
    window.localStorage.setItem(consumerStorageKey("connectIntentLocal"), "{}");
    window.localStorage.setItem(consumerStorageKey("cart", "user-a"), "{}");
    window.localStorage.setItem(consumerStorageKey("uiPreferences"), "{}");
  }

  it("sign-out drops tab state and pre-sign-in intents but keeps device and per-account data", () => {
    seedForeignData();
    seedTabState();
    adoptConsumerSessionAccount("user-a");

    clearConsumerSignedOutState();

    expect(
      window.sessionStorage.getItem(consumerStorageKey("checkoutPlaceIntent", "org-1")),
    ).toBeNull();
    expect(
      window.sessionStorage.getItem(consumerStorageKey("smartBack", "/personal/utang")),
    ).toBeNull();
    expect(window.sessionStorage.getItem(consumerStorageKey("merchantShopUi", "org-1"))).toBeNull();
    expect(
      window.sessionStorage.getItem(consumerStorageKey("pendingSubscriptionCheckout")),
    ).toBeNull();
    expect(window.sessionStorage.getItem(consumerStorageKey("sessionAccount"))).toBeNull();
    expect(window.localStorage.getItem(consumerStorageKey("connectIntentLocal"))).toBeNull();
    expect(window.localStorage.getItem(consumerStorageKey("cart", "user-a"))).toBe("{}");
    expect(window.localStorage.getItem(consumerStorageKey("uiPreferences"))).toBe("{}");
    expectForeignDataIntact();
  });

  it("a different account drops the previous account's tab state and keeps new intents", () => {
    seedForeignData();
    expect(adoptConsumerSessionAccount("user-a")).toBe(false);
    seedTabState();

    expect(adoptConsumerSessionAccount("user-b")).toBe(true);

    expect(
      window.sessionStorage.getItem(consumerStorageKey("checkoutPlaceIntent", "org-1")),
    ).toBeNull();
    expect(
      window.sessionStorage.getItem(consumerStorageKey("smartBack", "/personal/utang")),
    ).toBeNull();
    expect(window.sessionStorage.getItem(consumerStorageKey("pendingSubscriptionCheckout"))).toBe(
      "{}",
    );
    expect(window.localStorage.getItem(consumerStorageKey("connectIntentLocal"))).toBe("{}");
    expect(window.sessionStorage.getItem(consumerStorageKey("sessionAccount"))).toBe("user-b");
    expectForeignDataIntact();
  });

  it("the same account signing in again keeps its tab state", () => {
    adoptConsumerSessionAccount("user-a");
    seedTabState();
    expect(adoptConsumerSessionAccount("user-a")).toBe(false);
    expect(window.sessionStorage.getItem(consumerStorageKey("checkoutPlaceIntent", "org-1"))).toBe(
      "{}",
    );
  });
});

describe("storage availability", () => {
  it("reports denied storage instead of throwing", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    expect(readConsumerItem("local", "pinoy-one.ui-preferences.v1")).toBeNull();
    expect(writeConsumerItem("local", "pinoy-one.ui-preferences.v1", "{}")).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(migrateLegacyConsumerStorage()).toBe(0);
    expect(() => clearConsumerSignedOutState()).not.toThrow();
  });

  it("reports a full store as quota and keeps the previous value", () => {
    window.localStorage.setItem("pinoy-one.ui-preferences.v1", "old");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(writeConsumerItem("local", "pinoy-one.ui-preferences.v1", "new")).toEqual({
      ok: false,
      reason: "quota",
    });
    expect(window.localStorage.getItem("pinoy-one.ui-preferences.v1")).toBe("old");
  });

  it("keeps the legacy value when migration hits the quota", () => {
    window.localStorage.setItem("exits.pos-client.ui-preferences.v1", "legacy");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(migrateLegacyConsumerStorage()).toBe(0);
    expect(window.localStorage.getItem("exits.pos-client.ui-preferences.v1")).toBe("legacy");
  });

  it("recognises quota errors from every engine", () => {
    expect(isQuotaExceededError(new DOMException("x", "QuotaExceededError"))).toBe(true);
    expect(isQuotaExceededError({ name: "NS_ERROR_DOM_QUOTA_REACHED" })).toBe(true);
    expect(isQuotaExceededError({ code: 22 })).toBe(true);
    expect(isQuotaExceededError(new Error("other"))).toBe(false);
  });

  it("keeps a refused write in page memory only, and sign-out clears it", () => {
    const key = consumerStorageKey("checkoutPlaceIntent", "org-1");
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    const storage = safeConsumerStorage("session");
    expect(() => storage.setItem(key, "client-order-1")).not.toThrow();
    expect(storage.getItem(key)).toBe("client-order-1");
    expect(window.sessionStorage.getItem(key)).toBeNull();
    setItem.mockRestore();

    clearConsumerSignedOutState();
    expect(safeConsumerStorage("session").getItem(key)).toBeNull();
  });

  it("reads and writes through the browser when storage works, and never throws when it is denied", () => {
    const key = consumerStorageKey("merchantShopUi", "org-1");
    safeConsumerStorage("session").setItem(key, "ui");
    expect(window.sessionStorage.getItem(key)).toBe("ui");
    safeConsumerStorage("session").removeItem(key);
    expect(window.sessionStorage.getItem(key)).toBeNull();

    const denied = vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    const storage = safeConsumerStorage("session");
    expect(() => storage.setItem(key, "x")).not.toThrow();
    expect(storage.getItem(key)).toBe("x");
    expect(() => storage.removeItem(key)).not.toThrow();
    expect(storage.getItem(key)).toBeNull();
    denied.mockRestore();
  });
});
