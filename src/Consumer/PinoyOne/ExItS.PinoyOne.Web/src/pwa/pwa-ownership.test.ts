import { describe, expect, it, vi } from "vitest";
import {
  clearPinoyOneInstallation,
  isPinoyOneCacheName,
  isPinoyOneRegistration,
} from "@/pwa/pwa-ownership";

const ORIGIN = "http://one.exits.localhost:2130";

function registration(scope: string, script: string | null) {
  return {
    scope,
    active: script ? { scriptURL: script } : null,
    waiting: null,
    installing: null,
    unregister: vi.fn(async () => true),
  } as unknown as ServiceWorkerRegistration & { unregister: ReturnType<typeof vi.fn> };
}

function fakeWindow(registrations: ServiceWorkerRegistration[], cacheNames: string[]) {
  const names = [...cacheNames];
  const caches = {
    keys: vi.fn(async () => [...names]),
    delete: vi.fn(async (name: string) => {
      const index = names.indexOf(name);
      if (index >= 0) names.splice(index, 1);
      return index >= 0;
    }),
  };
  const target = {
    location: { origin: ORIGIN },
    navigator: { serviceWorker: { getRegistrations: vi.fn(async () => registrations) } },
    caches,
  } as unknown as Window;
  return { target, names, caches };
}

describe("Pinoy One PWA ownership", () => {
  it("owns only pinoy-one caches", () => {
    expect(isPinoyOneCacheName("pinoy-one-precache-v2-http://one.exits.localhost:2130/")).toBe(
      true,
    );
    expect(isPinoyOneCacheName("pinoy-one-on-demand")).toBe(true);
    expect(isPinoyOneCacheName("pinoy-one-static-fonts")).toBe(true);
    expect(isPinoyOneCacheName("pinoy-business-precache-v2")).toBe(false);
    expect(isPinoyOneCacheName("workbox-precache-v2-http://one.exits.localhost:2130/")).toBe(false);
    expect(isPinoyOneCacheName("pinoy-oneX")).toBe(false);
    expect(isPinoyOneCacheName("exits-pos-runtime")).toBe(false);
  });

  it("owns only /sw.js at the root scope of this origin", () => {
    expect(isPinoyOneRegistration(registration(`${ORIGIN}/`, `${ORIGIN}/sw.js`), ORIGIN)).toBe(
      true,
    );
    expect(isPinoyOneRegistration(registration(`${ORIGIN}/`, null), ORIGIN)).toBe(true);
    expect(isPinoyOneRegistration(registration(`${ORIGIN}/pos/`, `${ORIGIN}/sw.js`), ORIGIN)).toBe(
      false,
    );
    expect(isPinoyOneRegistration(registration(`${ORIGIN}/`, `${ORIGIN}/pos-sw.js`), ORIGIN)).toBe(
      false,
    );
    expect(
      isPinoyOneRegistration(
        registration("http://pos.exits.localhost:2031/", "http://pos.exits.localhost:2031/sw.js"),
        ORIGIN,
      ),
    ).toBe(false);
  });

  it("removes Pinoy One's worker and caches and leaves foreign ones", async () => {
    const ours = registration(`${ORIGIN}/`, `${ORIGIN}/sw.js`);
    const foreignScope = registration(`${ORIGIN}/business/`, `${ORIGIN}/business/sw.js`);
    const foreignScript = registration(`${ORIGIN}/`, `${ORIGIN}/other-sw.js`);
    const { target, names } = fakeWindow(
      [ours, foreignScope, foreignScript],
      [
        "pinoy-one-precache-v2-http://one.exits.localhost:2130/",
        "pinoy-one-on-demand",
        "pinoy-business-precache-v2",
        "third-party-cache",
      ],
    );

    const result = await clearPinoyOneInstallation(target);

    expect(result).toEqual({ unregistered: 1, cachesCleared: 2 });
    expect(ours.unregister).toHaveBeenCalledTimes(1);
    expect(foreignScope.unregister).not.toHaveBeenCalled();
    expect(foreignScript.unregister).not.toHaveBeenCalled();
    expect(names).toEqual(["pinoy-business-precache-v2", "third-party-cache"]);
  });

  it("never throws when service workers or Cache Storage are unavailable", async () => {
    const target = {
      location: { origin: ORIGIN },
      navigator: {
        serviceWorker: {
          getRegistrations: vi.fn(async () => {
            throw new DOMException("denied", "SecurityError");
          }),
        },
      },
      caches: {
        keys: vi.fn(async () => {
          throw new DOMException("denied", "SecurityError");
        }),
      },
    } as unknown as Window;
    await expect(clearPinoyOneInstallation(target)).resolves.toEqual({
      unregistered: 0,
      cachesCleared: 0,
    });
  });
});
