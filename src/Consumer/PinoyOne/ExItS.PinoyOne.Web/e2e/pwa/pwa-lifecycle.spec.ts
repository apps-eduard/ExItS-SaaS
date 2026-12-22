import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium, type Page } from "@playwright/test";
import {
  cacheInventory,
  expect,
  expectForeignStateIntact,
  installAndControl,
  PRIVATE_MARKERS,
  runtimeCacheText,
  seedForeignState,
  signIn,
  test,
  waitForServiceWorker,
  webStorageSnapshot,
} from "./support/pwa-test";

const PRECACHE = /^pinoy-one-precache-v2-/;

/** Online Required when the browser reports offline; otherwise sign-in with the offline notice. */
function offlineState(page: Page) {
  return page
    .getByTestId("online-required-boot")
    .or(page.getByTestId("connectivity-notice"))
    .first();
}

function precacheUrls(inventory: Record<string, string[]>) {
  const name = Object.keys(inventory).find((cache) => PRECACHE.test(cache));
  return name ? inventory[name] : [];
}

test.describe("Pinoy One service worker lifecycle (production build)", () => {
  test("fresh install registers only the Pinoy One worker and Pinoy One caches", async ({
    page,
    stack,
  }) => {
    const worker = await installAndControl(page);
    expect(worker.scope).toBe(`${stack.origin}/`);
    expect(worker.scriptURL).toBe(`${stack.origin}/sw.js`);

    const manifest = await page.evaluate(async () => {
      const response = await fetch("/manifest.webmanifest");
      return (await response.json()) as { id: string; start_url: string; scope: string };
    });
    expect(manifest).toMatchObject({
      id: "/?app=pinoy-one",
      start_url: "/personal/home",
      scope: "/",
    });

    const inventory = await cacheInventory(page);
    for (const name of Object.keys(inventory)) {
      expect(name, "every cache this origin holds belongs to Pinoy One").toMatch(
        /^pinoy-one(?:-|$)/,
      );
    }
    const urls = precacheUrls(inventory);
    expect(urls.length).toBeGreaterThan(100);
    for (const url of urls) {
      const pathname = new URL(url).pathname;
      expect(pathname).not.toMatch(/-api\/|\/api\/|\/session\/|ticket/i);
      expect(pathname).not.toMatch(
        /cashier|seller|operations-shell|playground|ui-standards|design-studio|outbox/i,
      );
    }
  });

  test("browsing private screens never stores API responses in Cache Storage", async ({ page }) => {
    await installAndControl(page);
    await signIn(page);
    await page.goto("/personal/utang/lent");
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });
    for (const route of ["/personal/todo", "/personal/people", "/personal/orders"]) {
      await page.goto(route);
      await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
    }

    const inventory = await cacheInventory(page);
    for (const urls of Object.values(inventory)) {
      for (const url of urls) expect(url).not.toMatch(/platform-api|pos-api|\/api\//);
    }
    const runtime = await runtimeCacheText(page);
    for (const marker of PRIVATE_MARKERS) expect(runtime).not.toContain(marker);
  });

  test("an upgraded build installs, activates on Refresh and keeps other applications' state", async ({
    page,
    stack,
  }) => {
    await installAndControl(page);
    await seedForeignState(page);
    await signIn(page);
    const before = precacheUrls(await cacheInventory(page)).find((url) =>
      url.includes("index.html"),
    );
    expect(before).toBeTruthy();

    const revision = await stack.publishUpgrade();
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration("/");
      await registration?.update();
    });
    const dialog = page.getByTestId("pwa-update-dialog");
    await expect(dialog).toBeVisible({ timeout: 30_000 });
    await dialog.getByRole("button").click();

    await expect
      .poll(
        async () =>
          precacheUrls(await cacheInventory(page).catch(() => ({}))).find((url) =>
            url.includes("index.html"),
          ) ?? "",
        { timeout: 30_000 },
      )
      .toContain(revision);
    const after = precacheUrls(await cacheInventory(page));
    expect(after).not.toContain(before);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
    await expectForeignStateIntact(page);
  });

  test("a damaged precache still launches, and Refresh from server rebuilds it without touching other applications", async ({
    page,
  }) => {
    await installAndControl(page);
    await seedForeignState(page);
    const fullCount = precacheUrls(await cacheInventory(page)).length;

    const removed = await page.evaluate(async () => {
      const name = (await caches.keys()).find((cache) => cache.startsWith("pinoy-one-precache-"));
      if (!name) return 0;
      const cache = await caches.open(name);
      const keys = await cache.keys();
      const damaged = keys.filter(
        (request, index) => index % 2 === 0 || request.url.includes("index.html"),
      );
      for (const request of damaged) await cache.delete(request);
      return damaged.length;
    });
    expect(removed).toBeGreaterThan(10);

    await signIn(page);
    await page.goto("/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 30_000 });

    await page.getByTestId("shell-connection-button").first().click();
    await page.getByTestId("shell-connection-button-refresh").click();
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
    await waitForServiceWorker(page);
    await expect
      .poll(async () => precacheUrls(await cacheInventory(page).catch(() => ({}))).length, {
        timeout: 30_000,
      })
      .toBe(fullCount);
    await expectForeignStateIntact(page);
  });

  test("offline launch shows only the offline state with no private data, then reconnects", async ({
    page,
    context,
  }) => {
    await installAndControl(page);
    await signIn(page);
    await page.goto("/personal/utang/lent");
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });

    await context.setOffline(true);
    await page.reload();
    await expect(offlineState(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("personal-shell")).toHaveCount(0);
    for (const marker of PRIVATE_MARKERS) {
      await expect(page.getByText(marker)).toHaveCount(0);
    }

    await context.setOffline(false);
    await page.goto("/personal/utang/lent");
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });
  });

  test("after a browser restart the worker still serves the shell, tab state is gone and nothing private was persisted", async ({
    stack,
  }) => {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-pwa-profile-"));
    const launch = () =>
      chromium.launchPersistentContext(profile, {
        baseURL: stack.origin,
        serviceWorkers: "allow",
        headless: true,
      });
    try {
      let context = await launch();
      let page = context.pages()[0] ?? (await context.newPage());
      await installAndControl(page);
      await signIn(page);
      await page.goto("/personal/utang/lent");
      await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });
      await context.close();

      context = await launch();
      page = context.pages()[0] ?? (await context.newPage());
      await page.goto("/personal/home");
      expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(
        `${stack.origin}/sw.js`,
      );
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 30_000 });

      const storage = await webStorageSnapshot(page);
      const persisted = JSON.stringify(storage.local);
      for (const marker of PRIVATE_MARKERS) expect(persisted).not.toContain(marker);
      for (const key of Object.keys(storage.local)) {
        expect(key, "only Pinoy One device keys persist").toMatch(/^pinoy-one\./);
      }
      // The only browser database is Workbox's expiry index for the static runtime caches.
      const databases = await page.evaluate(async () => {
        const out: Record<string, Array<{ url?: string; cacheName?: string }>> = {};
        for (const db of await indexedDB.databases()) {
          const name = db.name ?? "";
          out[name] = await new Promise((resolve, reject) => {
            const open = indexedDB.open(name);
            open.onerror = () => reject(open.error);
            open.onsuccess = () => {
              const handle = open.result;
              const stores = Array.from(handle.objectStoreNames);
              if (stores.length === 0) {
                handle.close();
                resolve([]);
                return;
              }
              const rows: Array<{ url?: string; cacheName?: string }> = [];
              const tx = handle.transaction(stores);
              for (const store of stores) {
                const request = tx.objectStore(store).getAll();
                request.onsuccess = () => rows.push(...(request.result as typeof rows));
              }
              tx.oncomplete = () => {
                handle.close();
                resolve(rows);
              };
            };
          });
        }
        return out;
      });
      for (const [name, rows] of Object.entries(databases)) {
        expect(name).toBe("workbox-expiration");
        for (const row of rows) {
          expect(row.cacheName).toMatch(/^pinoy-one-(?:static-fonts|on-demand)$/);
          expect(row.url ?? "").not.toMatch(/-api\/|\/api\/|ticket/i);
        }
      }

      await context.setOffline(true);
      await page.reload();
      await expect(offlineState(page)).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId("personal-shell")).toHaveCount(0);
      await context.close();
    } finally {
      // Chrome can hold the profile briefly after close; a leftover temp folder is harmless.
      try {
        fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
      } catch {
        /* ignore */
      }
    }
  });
});
