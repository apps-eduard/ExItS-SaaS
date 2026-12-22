import { describe, expect, it, vi } from "vitest";
import { activatePwaUpdate } from "@/pwa/activate-pwa-update";

const ORIGIN = "https://pos.example.test";
const POS_PRECACHE = `exits-pos-precache-v2-${ORIGIN}/`;

describe("activatePwaUpdate", () => {
  it("asks the waiting copy to take over and does not clear it once it does", async () => {
    const postMessage = vi.fn();
    let onChange: (() => void) | undefined;
    const clearTimeout = vi.fn();
    const unregister = vi.fn();
    const target = {
      setTimeout: (callback: () => void) => {
        void callback;
        return 1;
      },
      clearTimeout,
      location: { origin: ORIGIN },
      navigator: {
        serviceWorker: {
          getRegistration: vi.fn().mockResolvedValue({
            waiting: { postMessage },
            installing: null,
          }),
          addEventListener: (_name: string, listener: () => void) => {
            onChange = listener;
          },
          getRegistrations: vi
            .fn()
            .mockResolvedValue([
              { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister },
            ]),
        },
      },
      caches: {
        keys: vi.fn().mockResolvedValue([POS_PRECACHE]),
        delete: vi.fn(),
      },
    } as unknown as Window;

    const pending = activatePwaUpdate(target);
    await vi.waitFor(() => expect(postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" }));
    onChange?.();
    await pending;

    expect(unregister).not.toHaveBeenCalled();
    expect(clearTimeout).toHaveBeenCalled();
  });

  it("removes only the installed POS copy when it never takes over", async () => {
    const unregister = vi.fn().mockResolvedValue(true);
    const foreignUnregister = vi.fn().mockResolvedValue(true);
    const cacheDelete = vi.fn().mockResolvedValue(true);
    const target = {
      setTimeout: (callback: () => void) => {
        callback();
        return 1;
      },
      clearTimeout: vi.fn(),
      location: { origin: ORIGIN },
      navigator: {
        serviceWorker: {
          getRegistration: vi.fn().mockResolvedValue({
            waiting: { postMessage: vi.fn() },
            installing: null,
          }),
          addEventListener: vi.fn(),
          getRegistrations: vi.fn().mockResolvedValue([
            { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister },
            {
              scope: `${ORIGIN}/one/`,
              active: { scriptURL: `${ORIGIN}/one/sw.js` },
              unregister: foreignUnregister,
            },
          ]),
        },
      },
      caches: {
        keys: vi.fn().mockResolvedValue([POS_PRECACHE, `pinoy-one-precache-v2-${ORIGIN}/one/`]),
        delete: cacheDelete,
      },
    } as unknown as Window;

    await activatePwaUpdate(target);

    expect(unregister).toHaveBeenCalledTimes(1);
    expect(foreignUnregister).not.toHaveBeenCalled();
    expect(cacheDelete).toHaveBeenCalledTimes(1);
    expect(cacheDelete).toHaveBeenCalledWith(POS_PRECACHE);
  });
});
