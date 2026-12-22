import { expect, test, type Page } from "@playwright/test";
import { waitForServiceWorker } from "./helpers";
import { mockBoundCashierSession, signInAndBindCashier } from "./mock-bound-session";
import { mockPosCatalogApi } from "./mock-pos-catalog-route";
import { prepareSellReady } from "./mock-sell-ready";

/**
 * B6 PWA isolation against the production build with its service worker enabled.
 * The first page load is not controlled by the worker (no clients.claim), so the mocked
 * Platform and POS APIs still intercept the sign-in flow.
 */

const FOREIGN_CACHE = "pinoy-one-precache-v2-foreign";
const FOREIGN_DB = "pinoy-one-offline-foreign";
const FOREIGN_KEY = "exits.pinoy-one.b6-marker";
const FOREIGN_SCOPE_PATH = "/b6-foreign/";

async function cacheNames(page: Page) {
  return page.evaluate(() => caches.keys());
}

async function registrationScopes(page: Page) {
  return page.evaluate(async () =>
    (await navigator.serviceWorker.getRegistrations()).map((registration) => registration.scope),
  );
}

test.describe("B6 PWA isolation", () => {
  test("declares a stable install identity and POS-scoped cache names", async ({
    page,
    request,
  }) => {
    const manifest = (await (await request.get("/manifest.webmanifest")).json()) as {
      id?: string;
      scope?: string;
      start_url?: string;
    };
    expect(manifest).toMatchObject({ id: "/", scope: "/", start_url: "/" });

    await page.route("**/platform-api/**", (route) =>
      route.fulfill({ status: 401, contentType: "application/json", body: "{}" }),
    );
    await page.goto("/sign-in");
    await waitForServiceWorker(page);
    const origin = new URL(page.url()).origin;
    await expect
      .poll(async () => (await cacheNames(page)).includes(`exits-pos-precache-v2-${origin}/`))
      .toBe(true);
    for (const name of await cacheNames(page)) {
      expect(
        name === "pos-static-fonts" || name.startsWith("exits-pos-"),
        `unexpected cache ${name}`,
      ).toBe(true);
    }
    await expect(page.getByTestId("pos-storage-health")).toHaveAttribute(
      "data-indexed-db",
      "available",
    );
  });

  test("Refresh from server clears only POS-owned workers and caches", async ({ page }) => {
    await mockBoundCashierSession(page);
    await prepareSellReady(page);
    await mockPosCatalogApi(page);
    await signInAndBindCashier(page);
    await waitForServiceWorker(page);
    const origin = new URL(page.url()).origin;
    const posPrecache = `exits-pos-precache-v2-${origin}/`;
    await expect.poll(async () => (await cacheNames(page)).includes(posPrecache)).toBe(true);

    // Another application's state on the same origin, plus a POS-built worker at another scope.
    await page.evaluate(
      async ({ foreignCache, foreignDb, foreignKey, foreignScope, posCache }) => {
        await navigator.serviceWorker.register("/sw.js", { scope: foreignScope });
        await (await caches.open(foreignCache)).put("/foreign-marker", new Response("one"));
        await (await caches.open(posCache)).put("/__b6-pos-marker", new Response("pos"));
        window.localStorage.setItem(foreignKey, "keep");
        await new Promise<void>((resolve, reject) => {
          const request = indexedDB.open(foreignDb, 1);
          request.onupgradeneeded = () => request.result.createObjectStore("rows");
          request.onsuccess = () => {
            request.result.close();
            resolve();
          };
          request.onerror = () => reject(request.error);
        });
      },
      {
        foreignCache: FOREIGN_CACHE,
        foreignDb: FOREIGN_DB,
        foreignKey: FOREIGN_KEY,
        foreignScope: FOREIGN_SCOPE_PATH,
        posCache: posPrecache,
      },
    );
    await expect
      .poll(async () => (await registrationScopes(page)).includes(`${origin}${FOREIGN_SCOPE_PATH}`))
      .toBe(true);

    await page.getByTestId("org-shell-connection-button").click();
    const navigation = page.waitForEvent("load");
    await page.getByTestId("org-shell-connection-button-refresh").click();
    await navigation;

    expect(await registrationScopes(page)).toContain(`${origin}${FOREIGN_SCOPE_PATH}`);
    expect(await cacheNames(page)).toContain(FOREIGN_CACHE);
    const posMarkerSurvived = await page.evaluate(
      async ({ cacheName }) => {
        if (!(await caches.has(cacheName))) {
          return false;
        }
        return Boolean(await (await caches.open(cacheName)).match("/__b6-pos-marker"));
      },
      { cacheName: posPrecache },
    );
    expect(posMarkerSurvived).toBe(false);
    const foreign = await page.evaluate(
      async ({ foreignDb, foreignKey }) => ({
        key: window.localStorage.getItem(foreignKey),
        db: (await indexedDB.databases()).some((info) => info.name === foreignDb),
      }),
      { foreignDb: FOREIGN_DB, foreignKey: FOREIGN_KEY },
    );
    expect(foreign).toEqual({ key: "keep", db: true });
  });
});
