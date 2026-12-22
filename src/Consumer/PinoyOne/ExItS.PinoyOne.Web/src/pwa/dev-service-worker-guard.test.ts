import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEV_SW_CLEARED_SESSION_KEY,
  recoverDevelopmentOriginFromStaleServiceWorker,
} from "@/pwa/dev-service-worker-guard";

const ORIGIN = "http://one.exits.localhost:2130";

function registration(scope: string, script: string) {
  return {
    scope,
    active: { scriptURL: script },
    waiting: null,
    installing: null,
    unregister: vi.fn().mockResolvedValue(true),
  };
}

describe("recoverDevelopmentOriginFromStaleServiceWorker", () => {
  afterEach(() => {
    window.sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("unregisters the leftover Pinoy One worker and reloads once in development", async () => {
    const ours = registration(`${ORIGIN}/`, `${ORIGIN}/sw.js`);
    const getRegistrations = vi.fn().mockResolvedValue([ours]);
    const cachesDelete = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();

    Object.defineProperty(window, "location", {
      configurable: true,
      value: { origin: ORIGIN, reload },
    });
    vi.stubGlobal("navigator", {
      serviceWorker: { getRegistrations },
    });
    vi.stubGlobal("caches", {
      keys: vi.fn().mockResolvedValue([`pinoy-one-precache-v2-${ORIGIN}/`]),
      delete: cachesDelete,
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();

    expect(ours.unregister).toHaveBeenCalledTimes(1);
    expect(cachesDelete).toHaveBeenCalledWith(`pinoy-one-precache-v2-${ORIGIN}/`);
    expect(window.sessionStorage.getItem(DEV_SW_CLEARED_SESSION_KEY)).toBe("1");
    expect(DEV_SW_CLEARED_SESSION_KEY).toBe("pinoy-one.pwa.dev-sw-cleared.v1");
    expect(reload).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      recovered: true,
      willReload: true,
      unregistered: 1,
      cachesCleared: 1,
    });
  });

  it("leaves unrelated workers and foreign caches alone", async () => {
    const otherScope = registration(`${ORIGIN}/business/`, `${ORIGIN}/business/sw.js`);
    const otherScript = registration(`${ORIGIN}/`, `${ORIGIN}/other-sw.js`);
    const cachesDelete = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { origin: ORIGIN, reload },
    });
    vi.stubGlobal("navigator", {
      serviceWorker: { getRegistrations: vi.fn().mockResolvedValue([otherScope, otherScript]) },
    });
    vi.stubGlobal("caches", {
      keys: vi.fn().mockResolvedValue(["pinoy-business-precache-v2", "workbox-precache-v2"]),
      delete: cachesDelete,
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();

    expect(otherScope.unregister).not.toHaveBeenCalled();
    expect(otherScript.unregister).not.toHaveBeenCalled();
    expect(cachesDelete).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(result).toEqual({ recovered: false, willReload: false, unregistered: 0, cachesCleared: 0 });
  });

  it("does not reload twice in the same tab session", async () => {
    window.sessionStorage.setItem(DEV_SW_CLEARED_SESSION_KEY, "1");
    const ours = registration(`${ORIGIN}/`, `${ORIGIN}/sw.js`);
    const reload = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { origin: ORIGIN, reload },
    });
    vi.stubGlobal("navigator", {
      serviceWorker: {
        getRegistrations: vi.fn().mockResolvedValue([ours]),
      },
    });
    vi.stubGlobal("caches", {
      keys: vi.fn().mockResolvedValue([]),
      delete: vi.fn(),
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();
    expect(reload).not.toHaveBeenCalled();
    expect(result.willReload).toBe(false);
    expect(result.recovered).toBe(true);
  });
});
