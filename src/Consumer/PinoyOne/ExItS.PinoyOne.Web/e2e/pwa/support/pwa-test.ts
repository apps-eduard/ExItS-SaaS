import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";
import { PWA_E2E_PORT } from "./global-setup";
import {
  ACCOUNTS,
  PWA_STACK_CONTROL_PREFIX,
  type PwaStackState,
  type StubAccount,
} from "./pwa-stack";

/** Drives the loopback stack started by global-setup.ts. */
export type PwaStackClient = {
  origin: string;
  set(update: Partial<Pick<PwaStackState, "account" | "posDown">>): Promise<void>;
  state(): Promise<PwaStackState>;
  publishUpgrade(): Promise<string>;
};

function stackClient(request: APIRequestContext): PwaStackClient {
  const origin = `http://127.0.0.1:${PWA_E2E_PORT}`;
  const control = (name: string) => `${origin}${PWA_STACK_CONTROL_PREFIX}/${name}`;
  return {
    origin,
    async set(update) {
      expect((await request.post(control("state"), { data: update })).ok()).toBe(true);
    },
    async state() {
      return (await (await request.get(control("state"))).json()) as PwaStackState;
    },
    async publishUpgrade() {
      const response = await request.post(control("upgrade"));
      expect(response.ok()).toBe(true);
      return ((await response.json()) as { revision: string }).revision;
    },
  };
}

export const test = base.extend<{ stack: PwaStackClient }>({
  stack: [
    async ({ request }, use) => {
      const reset = await request.post(
        `http://127.0.0.1:${PWA_E2E_PORT}${PWA_STACK_CONTROL_PREFIX}/reset`,
      );
      expect(reset.ok()).toBe(true);
      await use(stackClient(request));
    },
    { auto: true },
  ],
});

export { expect };

/** Data from Ana's synthetic account that must never reach another account or survive sign-out. */
export const PRIVATE_MARKERS = ["Lola Santos", "Buy rice for Lola", "12700", "EX-1001-2002"];

/** Business application storage names Pinoy One must never create, read or clear. */
export const FOREIGN = {
  caches: ["pinoy-business-precache-v2", "workbox-precache-v2-foreign"],
  localStorage: {
    "exits.pos-client.offline-operating-grants.v1": "business-grant",
    "exits.pos-client.installation-device-id": "business-device",
  },
  database: "exits-offline-org-e2e",
  workerScope: "/business/",
};

export async function waitForServiceWorker(page: Page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    return {
      scope: registration.scope,
      scriptURL: registration.active?.scriptURL ?? "",
    };
  });
}

/** First visit installs the worker; the next load is controlled by it. */
export async function installAndControl(page: Page, route = "/sign-in") {
  await page.goto(route);
  const worker = await waitForServiceWorker(page);
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL ?? null))
    .not.toBeNull();
  return worker;
}

export async function signIn(page: Page, account: StubAccount = "ana") {
  await page.goto("/sign-in");
  await page.getByLabel("Email or staff login").fill(ACCOUNTS[account].username);
  await page.getByRole("textbox", { name: "Password" }).fill("synthetic-password");
  await page.getByTestId("sign-in-submit").click();
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
}

export async function signOut(page: Page) {
  await page.goto("/personal/home");
  await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByTestId("account-sign-out").click();
  await expect(page).toHaveURL(/\/sign-in/, { timeout: 20_000 });
}

export async function cacheInventory(page: Page) {
  return page.evaluate(async () => {
    const result: Record<string, string[]> = {};
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      result[name] = (await cache.keys()).map((request) => request.url);
    }
    return result;
  });
}

/** Text of every cached response outside the precache (runtime caches only). */
export async function runtimeCacheText(page: Page) {
  return page.evaluate(async () => {
    let text = "";
    for (const name of await caches.keys()) {
      if (name.includes("-precache-")) continue;
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        const response = await cache.match(request);
        text += `${request.url}\n${response ? await response.text() : ""}\n`;
      }
    }
    return text;
  });
}

export async function webStorageSnapshot(page: Page) {
  return page.evaluate(() => {
    const dump = (storage: Storage) =>
      Object.fromEntries(
        Array.from({ length: storage.length }, (_, index) => {
          const key = storage.key(index) ?? "";
          return [key, storage.getItem(key) ?? ""];
        }),
      );
    return { local: dump(localStorage), session: dump(sessionStorage) };
  });
}

export async function seedForeignState(page: Page) {
  await page.evaluate(async (foreign) => {
    for (const name of foreign.caches) {
      const cache = await caches.open(name);
      await cache.put("/business/marker", new Response("business"));
    }
    for (const [key, value] of Object.entries(foreign.localStorage)) {
      localStorage.setItem(key, value);
    }
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open(foreign.database, 1);
      open.onupgradeneeded = () => open.result.createObjectStore("outbox");
      open.onsuccess = () => {
        open.result.close();
        resolve();
      };
      open.onerror = () => reject(open.error);
    });
    await navigator.serviceWorker.register("/business/sw.js", { scope: foreign.workerScope });
  }, FOREIGN);
}

export async function expectForeignStateIntact(page: Page) {
  const snapshot = await page.evaluate(async (foreign) => {
    const cacheNames = await caches.keys();
    const databases = (await indexedDB.databases()).map((db) => db.name);
    const registrations = (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope);
    const local = Object.fromEntries(
      Object.keys(foreign.localStorage).map((key) => [key, localStorage.getItem(key)]),
    );
    return { cacheNames, databases, registrations, local };
  }, FOREIGN);
  for (const name of FOREIGN.caches) expect(snapshot.cacheNames).toContain(name);
  expect(snapshot.databases).toContain(FOREIGN.database);
  expect(snapshot.registrations.some((scope) => scope.endsWith(FOREIGN.workerScope))).toBe(true);
  expect(snapshot.local).toEqual(FOREIGN.localStorage);
}
