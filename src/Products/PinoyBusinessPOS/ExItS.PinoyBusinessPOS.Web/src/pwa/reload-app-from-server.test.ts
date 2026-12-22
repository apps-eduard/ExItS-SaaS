import { afterEach, describe, expect, it, vi } from "vitest";
import { beginCheckoutSubmission } from "@/pwa/apply-pwa-update";
import { reloadAppFromServer } from "@/pwa/reload-app-from-server";

const ORIGIN = "https://pos.example.test";
const POS_PRECACHE = `exits-pos-precache-v2-${ORIGIN}/`;

function target(options: { registrations: unknown[]; cacheNames: string[] }) {
  const cacheDelete = vi.fn().mockResolvedValue(true);
  const reload = vi.fn();
  const window = {
    navigator: {
      serviceWorker: {
        getRegistrations: vi.fn().mockResolvedValue(options.registrations),
      },
    },
    caches: {
      keys: vi.fn().mockResolvedValue(options.cacheNames),
      delete: cacheDelete,
    },
    location: { origin: ORIGIN, reload },
  } as unknown as Window;
  return { window, cacheDelete, reload };
}

describe("reloadAppFromServer", () => {
  let endSubmission: (() => void) | null = null;

  afterEach(() => {
    endSubmission?.();
    endSubmission = null;
  });

  it("clears the installed POS app and reloads even when no update is waiting", async () => {
    const unregister = vi.fn().mockResolvedValue(true);
    const { window, cacheDelete, reload } = target({
      registrations: [
        { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister },
      ],
      cacheNames: [POS_PRECACHE, "pos-static-fonts"],
    });

    await expect(reloadAppFromServer(window)).resolves.toBe(true);

    expect(unregister).toHaveBeenCalledTimes(1);
    expect(cacheDelete).toHaveBeenCalledWith(POS_PRECACHE);
    expect(cacheDelete).toHaveBeenCalledWith("pos-static-fonts");
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("preserves workers and caches it cannot verify as POS-owned", async () => {
    const foreign = vi.fn().mockResolvedValue(true);
    const unverified = vi.fn().mockResolvedValue(true);
    const { window, cacheDelete } = target({
      registrations: [
        {
          scope: `${ORIGIN}/other/`,
          active: { scriptURL: `${ORIGIN}/other/sw.js` },
          unregister: foreign,
        },
        // Root scope and /sw.js, but served from another origin: not ours.
        {
          scope: `${ORIGIN}/`,
          active: { scriptURL: "https://cdn.example.test/sw.js" },
          unregister: unverified,
        },
      ],
      cacheNames: [
        POS_PRECACHE,
        `pinoy-one-precache-v2-${ORIGIN}/`,
        "workbox-precache-v2-https://other.test/",
      ],
    });

    await reloadAppFromServer(window);

    expect(foreign).not.toHaveBeenCalled();
    expect(unverified).not.toHaveBeenCalled();
    expect(cacheDelete).toHaveBeenCalledTimes(1);
    expect(cacheDelete).toHaveBeenCalledWith(POS_PRECACHE);
  });

  it("does not reload or clear anything while a checkout request is in flight", async () => {
    const unregister = vi.fn().mockResolvedValue(true);
    const { window, cacheDelete, reload } = target({
      registrations: [
        { scope: `${ORIGIN}/`, active: { scriptURL: `${ORIGIN}/sw.js` }, unregister },
      ],
      cacheNames: [POS_PRECACHE],
    });
    endSubmission = beginCheckoutSubmission();

    await expect(reloadAppFromServer(window)).resolves.toBe(false);

    expect(unregister).not.toHaveBeenCalled();
    expect(cacheDelete).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });
});
