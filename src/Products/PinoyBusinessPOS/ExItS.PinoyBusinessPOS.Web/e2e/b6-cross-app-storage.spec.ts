/**
 * Stage B6 — cross-application storage isolation against the disposable isolated stack.
 * Production builds with service workers enabled serve both apps:
 *   POS_WEB_E2E_BASE_URL   http://pos.exits.localhost:2031   (POS `vite preview`)
 *   B45_PINOY_ONE_ORIGIN   http://one.exits.localhost:2130   (Pinoy One `vite preview`)
 *   B45_PASSWORD / B45_OWNER
 * Optional: B6_UPGRADE_REBUILD=1 rebuilds the served POS `dist` to publish a real service-worker update.
 * Signing out of, refreshing, upgrading or clearing one application must leave the other application's
 * service worker, caches, IndexedDB, local storage and session untouched.
 * Never point it at Local Validation (5177 / 8091) or a shared database.
 */
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import path from "node:path";
import { completeOfflinePinSetupIfNeeded } from "./mock-bound-session";

const env = (name: string) => process.env[name]?.trim() ?? "";
const BASE = env("POS_WEB_E2E_BASE_URL");
const PINOY_ONE_ORIGIN = env("B45_PINOY_ONE_ORIGIN");
const PASSWORD = env("B45_PASSWORD");
const OWNER = env("B45_OWNER");

const POS_ORIGIN = BASE ? new URL(BASE).origin : "";
const BUSINESS_SESSION_COOKIE = ".ExItS.Business.Session";
const CONSUMER_SESSION_COOKIE = ".ExItS.Consumer.Session";
const MARKER_KEY = "b6.cross-app.marker";
const MARKER_DB = "b6-cross-app-marker";

const configured =
  [BASE, PINOY_ONE_ORIGIN, PASSWORD, OWNER].every((v) => v.length > 0) &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  !/:(5177|5178|2030)\b/.test(PINOY_ONE_ORIGIN);

test.skip(
  !configured,
  "B6 cross-app acceptance requires the disposable isolated stack (see file header).",
);
test.use({ baseURL: BASE, serviceWorkers: "allow" });

type OriginSnapshot = {
  registrations: string[];
  caches: string[];
  databases: string[];
  localStorageKeys: string[];
};

async function waitForServiceWorker(page: Page) {
  const active = await page.evaluate(() =>
    Promise.race([
      navigator.serviceWorker.ready.then((r) => Boolean(r.active)),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 30000)),
    ]),
  );
  expect(active, `${new URL(page.url()).origin} has an active service worker`).toBe(true);
}

async function snapshotOrigin(page: Page): Promise<OriginSnapshot> {
  return page.evaluate(async () => {
    const registrations = await navigator.serviceWorker.getRegistrations();
    return {
      registrations: registrations
        .map((r) => `${r.scope} ${(r.active ?? r.waiting ?? r.installing)?.scriptURL ?? ""}`)
        .sort(),
      caches: (await caches.keys()).sort(),
      databases: (await indexedDB.databases()).map((d) => d.name ?? "").sort(),
      localStorageKeys: Object.keys(window.localStorage).sort(),
    };
  });
}

/** A marker in localStorage and IndexedDB that only the owning app's own clear may remove. */
async function plantMarker(page: Page) {
  await page.evaluate(
    async ({ key, dbName }) => {
      window.localStorage.setItem(key, "kept");
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("rows");
        request.onsuccess = () => {
          request.result.close();
          resolve();
        };
        request.onerror = () => reject(request.error);
      });
    },
    { key: MARKER_KEY, dbName: MARKER_DB },
  );
}

async function sessionStatus(page: Page) {
  return page.evaluate(async () => {
    const response = await fetch("/platform-api/api/v1/platform/auth/me", {
      credentials: "include",
    });
    return response.status;
  });
}

async function cookieValue(context: BrowserContext, origin: string, name: string) {
  return (await context.cookies(origin)).find((c) => c.name === name)?.value ?? null;
}

async function signInToBusiness(page: Page) {
  await page.goto(`${POS_ORIGIN}/sign-in`);
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
  await page.getByLabel("Email or staff login").fill(OWNER);
  await page.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 60000 });
  await completeOfflinePinSetupIfNeeded(page);
  await waitForServiceWorker(page);
}

/** Signs in through Pinoy One's own origin (its proxy forwards to the Platform API). */
async function signInToPinoyOne(page: Page) {
  await page.goto(`${PINOY_ONE_ORIGIN}/`);
  const status = await page.evaluate(
    async ({ owner, password }) => {
      const login = await fetch("/platform-api/api/v1/platform/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernameOrEmail: owner, password }),
      });
      return login.status;
    },
    { owner: OWNER, password: PASSWORD },
  );
  expect(status).toBe(200);
  await page.goto(`${PINOY_ONE_ORIGIN}/`);
  await waitForServiceWorker(page);
}

async function signOutViaApi(page: Page) {
  const status = await page.evaluate(async () => {
    const xsrf = (await (
      await fetch("/platform-api/api/v1/platform/antiforgery/token", { credentials: "include" })
    ).json()) as { token: string };
    const response = await fetch("/platform-api/api/v1/platform/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: { "X-XSRF-TOKEN": xsrf.token },
    });
    return response.status;
  });
  expect(status).toBeLessThan(300);
}

async function clearSiteData(context: BrowserContext, page: Page, origin: string) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("Storage.clearDataForOrigin", { origin, storageTypes: "all" });
  await cdp.detach();
}

function expectPreserved(after: OriginSnapshot, before: OriginSnapshot) {
  expect(after.registrations).toEqual(before.registrations);
  expect(after.caches).toEqual(expect.arrayContaining(before.caches));
  expect(after.databases).toEqual(expect.arrayContaining(before.databases));
  expect(after.localStorageKeys).toEqual(expect.arrayContaining(before.localStorageKeys));
}

test.describe.serial("B6 cross-application storage isolation", () => {
  test.describe.configure({ timeout: 240_000 });

  test("Business refresh, sign-out and site-data clear leave Pinoy One intact", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await signInToPinoyOne(page);
    await plantMarker(page);
    const oneBefore = await snapshotOrigin(page);
    const consumerBefore = await cookieValue(context, PINOY_ONE_ORIGIN, CONSUMER_SESSION_COOKIE);
    expect(oneBefore.registrations.length).toBeGreaterThan(0);
    expect(consumerBefore).toBeTruthy();

    await signInToBusiness(page);
    const posBefore = await snapshotOrigin(page);
    expect(
      posBefore.caches.every(
        (name) => name.startsWith("exits-pos-") || name === "pos-static-fonts",
      ),
    ).toBe(true);

    await page.getByTestId("org-shell-connection-button").first().click();
    const reloaded = page.waitForEvent("load", { timeout: 60000 });
    await page.getByTestId("org-shell-connection-button-refresh").click();
    await reloaded;
    await waitForServiceWorker(page);
    await signOutViaApi(page);
    await clearSiteData(context, page, POS_ORIGIN);
    expect(await cookieValue(context, POS_ORIGIN, BUSINESS_SESSION_COOKIE)).toBeNull();

    await page.goto(`${PINOY_ONE_ORIGIN}/`);
    expectPreserved(await snapshotOrigin(page), oneBefore);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MARKER_KEY)).toBe("kept");
    expect(await cookieValue(context, PINOY_ONE_ORIGIN, CONSUMER_SESSION_COOKIE)).toBe(
      consumerBefore,
    );
    expect(await sessionStatus(page)).toBe(200);
  });

  test("a Business app upgrade leaves Pinoy One intact", async ({ page, context }) => {
    test.skip(
      env("B6_UPGRADE_REBUILD") !== "1",
      "B6_UPGRADE_REBUILD=1 rebuilds the served POS dist to publish a new service worker",
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await signInToPinoyOne(page);
    await plantMarker(page);
    const oneBefore = await snapshotOrigin(page);
    const consumerBefore = await cookieValue(context, PINOY_ONE_ORIGIN, CONSUMER_SESSION_COOKIE);

    await signInToBusiness(page);
    execSync("npx vite build", {
      cwd: path.resolve(import.meta.dirname, ".."),
      env: { ...process.env, VITE_POS_BUILD_SHA: `b6-upgrade-${Date.now()}` },
      stdio: "ignore",
      timeout: 180_000,
    });
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration?.update();
    });
    const dialog = page.getByTestId("pwa-update-dialog");
    await expect(dialog).toBeVisible({ timeout: 60000 });
    const reloaded = page.waitForEvent("load", { timeout: 60000 });
    await dialog.getByRole("button").click();
    await reloaded;
    await waitForServiceWorker(page);
    const posAfter = await snapshotOrigin(page);
    expect(posAfter.registrations).toHaveLength(1);
    expect(
      posAfter.caches.every((name) => name.startsWith("exits-pos-") || name === "pos-static-fonts"),
    ).toBe(true);
    expect(
      await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        return registration?.waiting === null && Boolean(registration?.active);
      }),
    ).toBe(true);

    await page.goto(`${PINOY_ONE_ORIGIN}/`);
    expectPreserved(await snapshotOrigin(page), oneBefore);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MARKER_KEY)).toBe("kept");
    expect(await cookieValue(context, PINOY_ONE_ORIGIN, CONSUMER_SESSION_COOKIE)).toBe(
      consumerBefore,
    );
    expect(await sessionStatus(page)).toBe(200);
  });

  test("Pinoy One sign-out and site-data clear leave the Business app intact", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await signInToBusiness(page);
    await plantMarker(page);
    const posBefore = await snapshotOrigin(page);
    const businessBefore = await cookieValue(context, POS_ORIGIN, BUSINESS_SESSION_COOKIE);
    expect(posBefore.registrations.length).toBeGreaterThan(0);
    expect(businessBefore).toBeTruthy();

    await signInToPinoyOne(page);
    await signOutViaApi(page);
    await clearSiteData(context, page, PINOY_ONE_ORIGIN);
    expect(await cookieValue(context, PINOY_ONE_ORIGIN, CONSUMER_SESSION_COOKIE)).toBeNull();

    await page.goto(`${POS_ORIGIN}/`);
    expectPreserved(await snapshotOrigin(page), posBefore);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MARKER_KEY)).toBe("kept");
    expect(await cookieValue(context, POS_ORIGIN, BUSINESS_SESSION_COOKIE)).toBe(businessBefore);
    expect(await sessionStatus(page)).toBe(200);
    await expect(page).not.toHaveURL(/sign-in/);
  });
});
