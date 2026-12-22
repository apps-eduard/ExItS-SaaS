import { describe, expect, it, vi } from "vitest";
import { reloadAppFromServer } from "@/pwa/reload-app-from-server";

const ORIGIN = "http://one.exits.localhost:2130";

describe("reloadAppFromServer", () => {
  it("clears the installed Pinoy One copy only and reloads even when no update is waiting", async () => {
    const unregister = vi.fn().mockResolvedValue(true);
    const foreignUnregister = vi.fn().mockResolvedValue(true);
    const cacheDelete = vi.fn().mockResolvedValue(true);
    const reload = vi.fn();
    const target = {
      navigator: {
        serviceWorker: {
          getRegistrations: vi.fn().mockResolvedValue([
            { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister },
            {
              scope: `${ORIGIN}/business/`,
              active: { scriptURL: `${ORIGIN}/business/sw.js` },
              unregister: foreignUnregister,
            },
          ]),
        },
      },
      caches: {
        keys: vi
          .fn()
          .mockResolvedValue([`pinoy-one-precache-v2-${ORIGIN}/`, "pinoy-business-precache-v2"]),
        delete: cacheDelete,
      },
      location: { origin: ORIGIN, reload },
    } as unknown as Window;

    await reloadAppFromServer(target);

    expect(unregister).toHaveBeenCalledTimes(1);
    expect(foreignUnregister).not.toHaveBeenCalled();
    expect(cacheDelete).toHaveBeenCalledTimes(1);
    expect(cacheDelete).toHaveBeenCalledWith(`pinoy-one-precache-v2-${ORIGIN}/`);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
