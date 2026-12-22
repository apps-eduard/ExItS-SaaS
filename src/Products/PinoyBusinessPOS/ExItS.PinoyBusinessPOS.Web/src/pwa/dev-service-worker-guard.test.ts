import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEV_SW_CLEARED_SESSION_KEY,
  recoverDevelopmentOriginFromStaleServiceWorker,
} from "@/pwa/dev-service-worker-guard";

const ORIGIN = "http://pos.exits.localhost:2031";
const POS_PRECACHE = `exits-pos-precache-v2-${ORIGIN}/`;

function posRegistration(unregister = vi.fn().mockResolvedValue(true)) {
  return { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister };
}

describe("recoverDevelopmentOriginFromStaleServiceWorker", () => {
  afterEach(() => {
    window.sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("unregisters a leftover POS service worker and reloads once in development", async () => {
    const unregister = vi.fn().mockResolvedValue(true);
    const getRegistrations = vi.fn().mockResolvedValue([posRegistration(unregister)]);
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
      keys: vi.fn().mockResolvedValue([POS_PRECACHE]),
      delete: cachesDelete,
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();

    expect(unregister).toHaveBeenCalledTimes(1);
    expect(cachesDelete).toHaveBeenCalledWith(POS_PRECACHE);
    expect(window.sessionStorage.getItem(DEV_SW_CLEARED_SESSION_KEY)).toBe("1");
    expect(reload).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      recovered: true,
      willReload: true,
      unregistered: 1,
      cachesCleared: 1,
    });
  });

  it("leaves another application's service worker and caches alone and does not reload", async () => {
    const foreignUnregister = vi.fn().mockResolvedValue(true);
    const cachesDelete = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();

    Object.defineProperty(window, "location", {
      configurable: true,
      value: { origin: ORIGIN, reload },
    });
    vi.stubGlobal("navigator", {
      serviceWorker: {
        getRegistrations: vi.fn().mockResolvedValue([
          {
            scope: `${ORIGIN}/one/`,
            active: { scriptURL: `${ORIGIN}/one/sw.js` },
            unregister: foreignUnregister,
          },
        ]),
      },
    });
    vi.stubGlobal("caches", {
      keys: vi.fn().mockResolvedValue([`pinoy-one-precache-v2-${ORIGIN}/one/`, "user-downloads"]),
      delete: cachesDelete,
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();

    expect(foreignUnregister).not.toHaveBeenCalled();
    expect(cachesDelete).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(result).toEqual({
      recovered: false,
      willReload: false,
      unregistered: 0,
      cachesCleared: 0,
    });
  });

  it("does not reload twice in the same tab session", async () => {
    window.sessionStorage.setItem(DEV_SW_CLEARED_SESSION_KEY, "1");
    const unregister = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { origin: ORIGIN, reload },
    });
    vi.stubGlobal("navigator", {
      serviceWorker: {
        getRegistrations: vi.fn().mockResolvedValue([posRegistration(unregister)]),
      },
    });
    vi.stubGlobal("caches", {
      keys: vi.fn().mockResolvedValue([POS_PRECACHE]),
      delete: vi.fn().mockResolvedValue(true),
    });

    const result = await recoverDevelopmentOriginFromStaleServiceWorker();
    expect(reload).not.toHaveBeenCalled();
    expect(result.willReload).toBe(false);
    expect(result.recovered).toBe(true);
  });
});
