/**
 * Stage B4+B5 — Business acceptance against real Platform/POS APIs and, for cross-application cases, the real
 * Pinoy One dev server. Nothing is route-mocked.
 *
 * Runs only against the disposable stack from `tools/Start-IsolatedApplicationStack.ps1` with fixtures created
 * through owner and Personal APIs. Required environment:
 *   POS_WEB_E2E_BASE_URL   http://pos.exits.localhost:2031
 *   B45_PLATFORM_API       http://127.0.0.1:6488   (direct, for host-isolation probes and stock reads)
 *   B45_POS_API            http://127.0.0.1:6490
 *   B45_PASSWORD           synthetic shared password of seeded accounts
 *   B45_OWNER              Consumer owner who started the business (e.g. sofia.ramos)
 *   B45_CASHIER_LOGIN      generated staff login (local@ORG######)
 *   B45_CASHIER_PASSWORD   staff password chosen when the invitation was accepted
 *   B45_ORG_ID / B45_BRANCH_ID / B45_PRODUCT_ID
 * Optional (cross-application, real Pinoy One only):
 *   B45_PINOY_ONE_ORIGIN   http://one.exits.localhost:2130
 * Optional (B6.1.1 with the service worker on):
 *   B611_SW_DELAY_PROXY_PORT   port of a delay proxy this spec starts in front of B45_POS_API; serve the
 *                              preview with EXITS_POS_API_PROXY_TARGET=http://127.0.0.1:<port> and run only
 *                              --grep "with the service worker on" (the proxy is up only for that block)
 * Never point it at Local Validation (5177 / 8091) or a shared database.
 */
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import http from "node:http";
import { clientNavigate, completeOfflinePinSetupIfNeeded, expectSellEntryVisible } from "./mock-bound-session";
import { seedInstallationId } from "./mock-sell-ready";

const env = (name: string) => process.env[name]?.trim() ?? "";
const BASE = env("POS_WEB_E2E_BASE_URL");
const PLATFORM_API = env("B45_PLATFORM_API");
const POS_API = env("B45_POS_API");
const PASSWORD = env("B45_PASSWORD");
const OWNER = env("B45_OWNER");
const CASHIER_LOGIN = env("B45_CASHIER_LOGIN");
const CASHIER_PASSWORD = env("B45_CASHIER_PASSWORD");
const ORG_ID = env("B45_ORG_ID");
const BRANCH_ID = env("B45_BRANCH_ID");
const PRODUCT_ID = env("B45_PRODUCT_ID");
/** Public ExItS ID resolved (never submitted) on the ownership-transfer page. */
const LINKED_PUBLIC_ID = env("B45_TRANSFER_LOOKUP_ID");
const PINOY_ONE_ORIGIN = env("B45_PINOY_ONE_ORIGIN");
const SW_DELAY_PROXY_PORT = env("B611_SW_DELAY_PROXY_PORT");

const BUSINESS_HOST = "pos.exits.localhost";
const CONSUMER_HOST = "one.exits.localhost";
const BUSINESS_SESSION_COOKIE = ".ExItS.Business.Session";
const CONSUMER_SESSION_COOKIE = ".ExItS.Consumer.Session";

const configured =
  [BASE, PLATFORM_API, POS_API, PASSWORD, OWNER, CASHIER_LOGIN, CASHIER_PASSWORD, ORG_ID, BRANCH_ID, PRODUCT_ID, LINKED_PUBLIC_ID].every(
    (v) => v.length > 0,
  ) &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  !/:(8091|5288)\b/.test(PLATFORM_API) &&
  !/:(8092|5290)\b/.test(POS_API);

test.skip(!configured, "B4+B5 acceptance requires the disposable isolated stack (see file header).");
test.use({ baseURL: BASE, serviceWorkers: "block" });

type ApiResult = { status: number; setCookies: string[]; body: string };
type Method = "GET" | "POST" | "PUT";

function apiRequest(
  base: string,
  method: Method,
  path: string,
  host: string,
  options: { body?: unknown; cookie?: string; headers?: Record<string, string> } = {},
): Promise<ApiResult> {
  const target = new URL(path, base);
  const payload = options.body === undefined ? undefined : JSON.stringify(options.body);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        timeout: 20_000,
        method,
        hostname: target.hostname,
        port: target.port,
        path: target.pathname + target.search,
        headers: {
          Host: host,
          Accept: "application/json",
          ...(payload ? { "Content-Type": "application/json" } : {}),
          ...(options.cookie ? { Cookie: options.cookie } : {}),
          ...options.headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () =>
          resolve({
            status: res.statusCode ?? 0,
            setCookies: ([] as string[]).concat(res.headers["set-cookie"] ?? []),
            body: Buffer.concat(chunks).toString("utf8"),
          }),
        );
      },
    );
    req.on("error", reject);
    req.on("timeout", () => req.destroy(new Error(`${method} ${host}${target.pathname} timed out after 20 s`)));
    if (payload) req.write(payload);
    req.end();
  });
}

function cookieValue(setCookies: string[], name: string): string | null {
  for (const header of setCookies) {
    const [pair] = header.split(";");
    const i = pair.indexOf("=");
    if (i > 0 && pair.slice(0, i).trim() === name) return pair.slice(i + 1).trim();
  }
  return null;
}

async function apiLogin(username: string, password: string, host: string) {
  const login = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/login", host, {
    body: { usernameOrEmail: username, password },
  });
  expect(login.status, `${username} signs in on ${host}`).toBe(200);
  return login;
}

/** Owner reads branch stock through the real POS API (Business session + product bearer). */
type StockMovement = { sourceType: string; sourceId: string; movementType: string; quantityEffect: number };

/**
 * The stack is shared with the Consumer agent, so net stock can move concurrently.
 * Judge this sale by its own ledger entry instead of the product total.
 */
async function expectSaleDeductedOne(page: Page) {
  await expect(page).toHaveURL(/\/sales\/[0-9a-f-]{36}\/summary/);
  const saleId = /\/sales\/([0-9a-f-]{36})\/summary/.exec(page.url())![1];
  await expect
    .poll(
      async () => {
        const result = (await ownerPosGet(`/api/v1/pos/inventory/${PRODUCT_ID}/movements?page=1&pageSize=50`)) as {
          items?: StockMovement[];
        };
        return (result.items ?? [])
          .filter((m) => m.sourceType === "Sale" && m.sourceId === saleId)
          .map((m) => `${m.movementType} ${m.quantityEffect}`);
      },
      { timeout: 30000 },
    )
    .toEqual(["SaleDeduction -1"]);
}

/** The sale's own inventory ledger entries, read by the owner through the real POS API. */
async function expectDeductedOnce(saleId: string) {
  await expect
    .poll(
      async () => {
        const result = (await ownerPosGet(`/api/v1/pos/inventory/${PRODUCT_ID}/movements?page=1&pageSize=50`)) as {
          items?: StockMovement[];
        };
        return (result.items ?? [])
          .filter((m) => m.sourceType === "Sale" && m.sourceId === saleId)
          .map((m) => `${m.movementType} ${m.quantityEffect}`);
      },
      { timeout: 30000 },
    )
    .toEqual(["SaleDeduction -1"]);
}

/** Routes the cashier's sale POSTs through the real POS API and drops every answer. */
async function loseSaleAnswers(page: Page, posts: string[]) {
  await page.route("**/pos-api/api/v1/pos/sales", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    posts.push((route.request().postDataJSON() as { saleId: string }).saleId);
    const original = new URL(route.request().url());
    const loopback = new URL(original.href);
    loopback.hostname = "127.0.0.1";
    const recorded = await route.fetch({
      url: loopback.href,
      headers: { ...route.request().headers(), host: original.host },
    });
    expect(recorded.ok(), `sale recorded (${recorded.status()})`).toBe(true);
    await route.abort("connectionreset");
  });
}

async function ownerPosGet(path: string): Promise<unknown> {
  const login = await apiLogin(OWNER, PASSWORD, BUSINESS_HOST);
  const session = cookieValue(login.setCookies, BUSINESS_SESSION_COOKIE)!;
  const cookie = `${BUSINESS_SESSION_COOKIE}=${session}`;
  const xsrfResponse = await apiRequest(PLATFORM_API, "GET", "/api/v1/platform/antiforgery/token", BUSINESS_HOST, { cookie });
  const xsrfCookie = xsrfResponse.setCookies.map((c) => c.split(";")[0]).join("; ");
  const xsrf = (JSON.parse(xsrfResponse.body || "{}") as { token?: string }).token ?? "";
  const issued = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/token", BUSINESS_HOST, {
    cookie: [cookie, xsrfCookie].filter(Boolean).join("; "),
    headers: { "X-XSRF-TOKEN": xsrf },
    body: { grantType: "session", organizationId: ORG_ID, productCode: "pinoy-business-pos" },
  });
  expect(issued.status).toBe(200);
  const bearer = (JSON.parse(issued.body) as { accessToken: string }).accessToken;
  const response = await apiRequest(POS_API, "GET", path, BUSINESS_HOST, {
    cookie,
    headers: { Authorization: `Bearer ${bearer}`, "X-Pos-Organization-Id": ORG_ID, "X-Pos-Branch-Id": BRANCH_ID },
  });
  expect(response.status).toBe(200);
  return JSON.parse(response.body) as unknown;
}

/**
 * Forwards every POS API call to the real API unchanged. On request it holds the answer to a sale
 * the API has already recorded, drops that answer, or holds the reconciliation lookup, so a late
 * or lost response can be reproduced without Playwright routing (which bypasses the service worker).
 */
type DelayProxy = {
  posts: string[];
  lookups: string[];
  holdPostAnswers: boolean;
  dropPostAnswers: boolean;
  holdLookups: boolean;
  /** Drops the connection of every status lookup for a posted sale (a network failure). */
  failLookups: boolean;
  release: () => void;
  reset: () => void;
  close: () => Promise<void>;
};

async function startDelayProxy(port: number, upstream: string): Promise<DelayProxy> {
  let gate = Promise.resolve();
  let open = () => {};
  const arm = () => {
    gate = new Promise<void>((resolve) => {
      open = resolve;
    });
  };
  const proxy: DelayProxy = {
    posts: [],
    lookups: [],
    holdPostAnswers: false,
    dropPostAnswers: false,
    holdLookups: false,
    failLookups: false,
    release: () => open(),
    reset: () => {
      open();
      proxy.posts = [];
      proxy.lookups = [];
      proxy.holdPostAnswers = false;
      proxy.dropPostAnswers = false;
      proxy.holdLookups = false;
      proxy.failLookups = false;
      arm();
    },
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
  arm();
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      void (async () => {
        const body = Buffer.concat(chunks);
        const pathname = (req.url ?? "/").split("?")[0]!;
        const isSalePost = req.method === "POST" && /\/api\/v1\/pos\/sales$/.test(pathname);
        const lookup = req.method === "GET" ? /\/api\/v1\/pos\/sales\/([0-9a-f-]{36})$/.exec(pathname) : null;
        if (isSalePost) {
          proxy.posts.push((JSON.parse(body.toString("utf8")) as { saleId: string }).saleId);
        }
        if (lookup && proxy.posts.includes(lookup[1]!)) {
          proxy.lookups.push(lookup[1]!);
          if (proxy.failLookups) {
            res.socket?.destroy();
            return;
          }
          if (proxy.holdLookups) await gate;
        }
        const target = new URL(req.url ?? "/", upstream);
        const forward = http.request(
          { hostname: target.hostname, port: target.port, path: req.url, method: req.method, headers: req.headers },
          (answer) => {
            const out: Buffer[] = [];
            answer.on("data", (chunk: Buffer) => out.push(chunk));
            answer.on("end", () => {
              void (async () => {
                if (isSalePost && proxy.dropPostAnswers) {
                  res.socket?.destroy();
                  return;
                }
                if (isSalePost && proxy.holdPostAnswers) await gate;
                res.writeHead(answer.statusCode ?? 502, answer.headers);
                res.end(Buffer.concat(out));
              })();
            });
          },
        );
        forward.on("error", () => res.destroy());
        forward.end(body);
      })();
    });
  });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return proxy;
}

type SellerOrderSummary = { orderId?: string; id?: string; status: string; fulfillmentType: string; paymentMethod: string };

/** A Pinoy One pickup order the seller has not finished yet (Submitted, or Accepted and still Preparing). */
async function submittedPickupOrder(): Promise<SellerOrderSummary | undefined> {
  const page = (await ownerPosGet(`/api/v1/pos/organizations/${ORG_ID}/customer-orders?page=1&pageSize=50`)) as {
    items?: (SellerOrderSummary & { fulfillmentStatus?: string })[];
  };
  return (page.items ?? []).find(
    (o) =>
      (o.status === "Submitted" || (o.status === "Accepted" && o.fulfillmentStatus === "Preparing")) &&
      o.fulfillmentType === "Pickup" &&
      ["Cash", "ManualGCash"].includes(o.paymentMethod),
  );
}

async function useLightTheme(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("exits.pos-client.ui-preferences.v1", JSON.stringify({ theme: "light", locale: "en" }));
  });
}

async function signInAs(page: Page, login: string, password: string) {
  await page.goto("/sign-in");
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
  await page.getByLabel("Email or staff login").fill(login);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 60000 });
  await completeOfflinePinSetupIfNeeded(page);
}

async function businessSessionCookie(context: BrowserContext) {
  const cookies = await context.cookies(BASE);
  expect(cookies.some((c) => c.name === CONSUMER_SESSION_COOKIE)).toBe(false);
  return cookies.find((c) => c.name === BUSINESS_SESSION_COOKIE) ?? null;
}

async function signOut(page: Page) {
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByRole("menuitem", { name: /sign out/i }).click();
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
}

async function openSellAsCashier(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedInstallationId(page);
  await page.goto(`/sign-in?login=${encodeURIComponent(CASHIER_LOGIN)}`);
  await expect(page.getByLabel("Email or staff login")).toHaveValue(CASHIER_LOGIN, { timeout: 30000 });
  await page.getByRole("textbox", { name: "Password" }).fill(CASHIER_PASSWORD);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 60000 });
  await completeOfflinePinSetupIfNeeded(page);
  await expect(page.getByText("Your role: Cashier")).toBeVisible({ timeout: 30000 });
  await page.getByRole("button", { name: "Start selling" }).first().click();
  await expectSellEntryVisible(page);
  if (await page.getByTestId("sell-readiness-open-shift").isVisible().catch(() => false)) {
    await page.getByTestId("sell-readiness-open-shift").click();
    await expect(page.getByTestId("shift-open-page")).toBeVisible({ timeout: 30000 });
    await page.getByTestId("shift-register-chips").getByText(/Counter 1/).first().click();
    await page.getByTestId("shift-opening-cash").fill("500");
    await page.getByTestId("shift-open-confirm").click();
    await expect(page.getByTestId("shift-open-page")).toHaveCount(0, { timeout: 30000 });
    await clientNavigate(page, "/sell");
  }
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
}

async function startCheckoutForOneItem(page: Page) {
  await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
  await page.getByTestId("sell-cart-bar").click();
  await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
  await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30000 });
  await expect(page.getByTestId("checkout-amount-to-pay")).toContainText("25");
}

/** Reloads the page and returns to the sell floor with an empty cart. */
async function reloadToSellFloor(page: Page) {
  await page.reload();
  const startSelling = page.getByRole("button", { name: "Start selling" }).first();
  await expect(page.getByTestId("sell-floor").or(startSelling)).toBeVisible({ timeout: 30000 });
  if (await startSelling.isVisible()) {
    await startSelling.click();
    await expectSellEntryVisible(page);
  }
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
}

/** The rebuilt cart is held for the cashier's decision: nothing can be confirmed. */
async function expectHeldForDecision(page: Page) {
  const notice = page.getByTestId("checkout-recovery");
  await expect(notice).toHaveAttribute("data-recovery-confirmation", "required", { timeout: 60000 });
  await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
}

async function choosePayment(page: Page, testId: string) {
  const toggle = page.getByTestId("checkout-payment-collapse-toggle");
  if ((await toggle.getAttribute("aria-expanded")) !== "true") {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByTestId(testId).click();
}

test.describe.serial("B4+B5 Business acceptance", () => {
  test.describe.configure({ timeout: 120_000 });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await useLightTheme(page);
  });

  test("Consumer owner signs in on Business and reaches the started organization", async ({ page, context }) => {
    await signInAs(page, OWNER, PASSWORD);
    await expect(page).toHaveURL(/\/workspace$/, { timeout: 60000 });
    await expect(page.getByTestId("workspace-destination-manage_business")).toBeVisible({ timeout: 30000 });
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByText("B45 Synthetic Store").locator("visible=true").first()).toBeVisible();
    const session = await businessSessionCookie(context);
    expect(session?.httpOnly).toBe(true);
    expect(session?.domain).toBe(BUSINESS_HOST);
  });

  test("owner subscription and ownership-transfer pages load against the real APIs (read-only)", async ({ page }) => {
    await signInAs(page, OWNER, PASSWORD);
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    const orgBase = new URL(page.url()).pathname.replace(/\/$/, "");

    // Only the subscription and ownership flows are judged here (sign-in probes are covered elsewhere).
    const apiErrors: string[] = [];
    page.on("response", (r) => {
      const url = new URL(r.url());
      if (url.pathname.startsWith("/api/") || url.pathname.includes("-api/")) {
        if (r.status() >= 400) apiErrors.push(`${r.status()} ${url.pathname}`);
      }
    });

    await clientNavigate(page, `${orgBase}/subscription`);
    await expect(page.getByRole("heading", { name: "Plan usage" })).toBeVisible({ timeout: 30000 });
    await page.getByRole("button", { name: "Change plan" }).click();
    await expect(page.getByTestId("org-subscription-plans")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("org-subscription-current-badge")).toBeVisible();

    await clientNavigate(page, `${orgBase}/ownership-transfer`);
    await expect(page.getByTestId("org-ownership-transfer-page").first()).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("ownership-initiate-form")).toBeVisible();
    await page.getByTestId("ownership-target-input").fill(LINKED_PUBLIC_ID);
    await page.getByTestId("ownership-resolve").click();
    await expect(page.getByTestId("ownership-resolved-id")).toContainText(LINKED_PUBLIC_ID, { timeout: 30000 });
    await expect(page.getByTestId("ownership-request")).toBeVisible();

    expect(apiErrors).toEqual([]);
  });

  test("?login= prefills the generated staff login only; the password authenticates", async ({ page, context }) => {
    await page.goto(`/sign-in?login=${encodeURIComponent(CASHIER_LOGIN)}`);
    await expect(page.getByLabel("Email or staff login")).toHaveValue(CASHIER_LOGIN, { timeout: 30000 });
    await expect(page.getByRole("textbox", { name: "Password" })).toHaveValue("");
    await expect(page.getByTestId("staff-login-hint")).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/sign-in/);
    expect(await businessSessionCookie(context)).toBeNull();

    await page.goto("/sign-in?login=" + encodeURIComponent(`${OWNER}@example.com`));
    await expect(page.getByLabel("Email or staff login")).not.toHaveValue(`${OWNER}@example.com`);

    await page.getByLabel("Email or staff login").fill(CASHIER_LOGIN);
    await page.getByRole("textbox", { name: "Password" }).fill("wrong-password-B45");
    await page.getByTestId("sign-in-submit").click();
    await expect(page).toHaveURL(/\/sign-in/);
    expect(await businessSessionCookie(context)).toBeNull();
  });

  test("cashier cash sale deducts inventory", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    await expect(page.getByTestId("checkout-change")).toContainText("25");
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("summary-sale-number")).not.toHaveText("");
    await expectSaleDeductedOne(page);
  });

  test("B6: a lost checkout response is reconciled with the real POS API and never charged twice", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    await page.route("**/pos-api/api/v1/pos/sales", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      posts.push((route.request().postDataJSON() as { saleId: string }).saleId);
      // The real POS API records the sale; the browser never receives the answer.
      // Node cannot resolve *.localhost on every OS, so the request goes to loopback with the original Host.
      const original = new URL(route.request().url());
      const loopback = new URL(original.href);
      loopback.hostname = "127.0.0.1";
      const recorded = await route.fetch({
        url: loopback.href,
        headers: { ...route.request().headers(), host: original.host },
      });
      expect(recorded.ok(), `sale recorded (${recorded.status()})`).toBe(true);
      await route.abort("connectionreset");
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
    expect(posts).toHaveLength(1);
    expect(page.url()).toContain(posts[0]);
    await expectSaleDeductedOne(page);
    const unresolved = await page.evaluate(async () => {
      const listed = await indexedDB.databases();
      if (!listed.some((db) => db.name === "exits-pos-checkout-recovery")) return 0;
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("exits-pos-checkout-recovery");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const count = await new Promise<number>((resolve, reject) => {
        const request = db.transaction("attempts").objectStore("attempts").count();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      db.close();
      return count;
    });
    expect(unresolved).toBe(0);
  });

  test("B6.1: a changed cart is never shown as paid when an earlier sale was recorded (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    let lookupsBlocked = true;
    await page.route("**/pos-api/api/v1/pos/sales", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      posts.push((route.request().postDataJSON() as { saleId: string }).saleId);
      const original = new URL(route.request().url());
      const loopback = new URL(original.href);
      loopback.hostname = "127.0.0.1";
      const recorded = await route.fetch({
        url: loopback.href,
        headers: { ...route.request().headers(), host: original.host },
      });
      expect(recorded.ok(), `sale recorded (${recorded.status()})`).toBe(true);
      await route.abort("connectionreset");
    });
    await page.route("**/pos-api/api/v1/pos/sales/*", async (route) => {
      if (route.request().method() !== "GET" || !lookupsBlocked) return route.fallback();
      await route.abort("connectionreset");
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
      timeout: 60000,
    });
    expect(posts).toHaveLength(1);

    // The cashier changes the cart (one more item) while the earlier sale is unresolved.
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
    await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
    await page.getByTestId("sell-cart-bar").click();
    await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("checkout-amount-to-pay")).toContainText("50");
    await page.getByTestId("checkout-cash-received").fill("50");
    lookupsBlocked = false;
    await page.getByTestId("checkout-confirm").click();

    // The server knows the earlier sale. The changed cart is not charged and no paid receipt appears.
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "recorded", {
      timeout: 60000,
    });
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
    expect(posts).toHaveLength(1);
    await expect
      .poll(
        async () => {
          const result = (await ownerPosGet(`/api/v1/pos/inventory/${PRODUCT_ID}/movements?page=1&pageSize=50`)) as {
            items?: StockMovement[];
          };
          return (result.items ?? [])
            .filter((m) => m.sourceType === "Sale" && m.sourceId === posts[0])
            .map((m) => `${m.movementType} ${m.quantityEffect}`);
        },
        { timeout: 30000 },
      )
      .toEqual(["SaleDeduction -1"]);
  });

  test("B6.1.1: a delayed success for cart A never clears an identical cart B (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    let release!: () => void;
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/pos-api/api/v1/pos/sales", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      posts.push((route.request().postDataJSON() as { saleId: string }).saleId);
      // The real POS API records cart A at once; the browser receives the answer later.
      const original = new URL(route.request().url());
      const loopback = new URL(original.href);
      loopback.hostname = "127.0.0.1";
      const recorded = await route.fetch({
        url: loopback.href,
        headers: { ...route.request().headers(), host: original.host },
      });
      expect(recorded.ok(), `sale recorded (${recorded.status()})`).toBe(true);
      await released;
      await route.fulfill({ response: recorded });
    });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => posts.length, { timeout: 30000 }).toBe(1);

    // The cashier leaves, empties the cart and rings up the same item for the next customer.
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
    await page.locator('[data-testid="sell-cart-clear"]:visible').first().click();
    await page.getByTestId("sell-cart-clear-confirm").getByRole("button", { name: "Clear cart" }).click();
    await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
    await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText("25");

    release();
    await expect
      .poll(
        async () => {
          const result = (await ownerPosGet(`/api/v1/pos/inventory/${PRODUCT_ID}/movements?page=1&pageSize=50`)) as {
            items?: StockMovement[];
          };
          return (result.items ?? [])
            .filter((m) => m.sourceType === "Sale" && m.sourceId === posts[0])
            .map((m) => `${m.movementType} ${m.quantityEffect}`);
        },
        { timeout: 30000 },
      )
      .toEqual(["SaleDeduction -1"]);
    // Give the late answer time to (wrongly) act on cart B.
    await page.waitForTimeout(2000);
    expect(new URL(page.url()).pathname).toBe("/sell");
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
    await expect(page.getByText("Payment recorded. Sale completed.")).toHaveCount(0);
    await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText("25");
    expect(posts).toHaveLength(1);

    // Cart B is its own sale with its own receipt and its own deduction.
    await page.unroute("**/pos-api/api/v1/pos/sales");
    await page.locator('[data-testid="sell-pay"]:visible').first().click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30000 });
    // B6.1.2: cart B has cart A's items, so it is held until the cashier says it is a new purchase.
    const notice = page.getByTestId("checkout-recovery");
    await expect(notice).toHaveAttribute("data-recovery-confirmation", "required", { timeout: 30000 });
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    expect(posts).toHaveLength(1);
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await expect(notice).toHaveCount(0);
    await page.getByTestId("checkout-cash-received").fill("25");
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
    expect(page.url()).not.toContain(posts[0]);
    await expectSaleDeductedOne(page);
  });

  test("B6.1.2: lost response, failed status check, then Confirm and Check again record one sale (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    let lookupsBlocked = true;
    await loseSaleAnswers(page, posts);
    await page.route("**/pos-api/api/v1/pos/sales/*", async (route) => {
      if (route.request().method() !== "GET" || !lookupsBlocked) return route.fallback();
      await route.abort("connectionreset");
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
      timeout: 60000,
    });

    // Confirming again while the status is unknown sends nothing.
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
      timeout: 30000,
    });
    expect(posts).toHaveLength(1);

    lookupsBlocked = false;
    await page.getByTestId("checkout-recovery-check").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
    expect(page.url()).toContain(posts[0]);
    expect(posts).toHaveLength(1);
    await expect(page.getByText("Transaction status could not be confirmed")).toHaveCount(0);
    await expectDeductedOnce(posts[0]!);

    // The finished cart is gone: nothing is left to confirm again.
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
    await expect(page.locator('[data-testid="sell-cart-lines"]:visible')).toHaveCount(0);
    await expect(page.locator('[data-testid="sell-pay"]:visible').first()).toBeDisabled();
    expect(posts).toHaveLength(1);
  });

  test("B6.1.2: after a reload an identical cart is held until sold as a separate sale (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    let lookupsBlocked = true;
    await loseSaleAnswers(page, posts);
    await page.route("**/pos-api/api/v1/pos/sales/*", async (route) => {
      if (route.request().method() !== "GET" || !lookupsBlocked) return route.fallback();
      await route.abort("connectionreset");
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
      timeout: 60000,
    });
    lookupsBlocked = false;

    // The reload loses the in-memory cart; the cashier rings up the same item again.
    await page.reload();
    const startSelling = page.getByRole("button", { name: "Start selling" }).first();
    await expect(page.getByTestId("sell-floor").or(startSelling)).toBeVisible({ timeout: 30000 });
    if (await startSelling.isVisible()) {
      await startSelling.click();
      await expectSellEntryVisible(page);
    }
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
    await startCheckoutForOneItem(page);
    const notice = page.getByTestId("checkout-recovery");
    await expect(notice).toHaveAttribute("data-recovery-confirmation", "required", { timeout: 60000 });
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    await expect(page.getByText("Transaction status could not be confirmed")).toHaveCount(0);
    expect(posts).toHaveLength(1);
    await expectDeductedOnce(posts[0]!);

    await page.getByTestId("checkout-recovery-sell-separately").click();
    await page.getByTestId("checkout-cash-received").fill("25");
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
    expect(posts).toHaveLength(2);
    expect(new Set(posts).size).toBe(2);
    expect(page.url()).toContain(posts[1]);
    await expectDeductedOnce(posts[0]!);
    await expectDeductedOnce(posts[1]!);
  });

  test("B6.1.3: an undecided hold survives a second reload and signing in again (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await page.getByTestId("checkout-cash-received").fill("50");
    const posts: string[] = [];
    let lookupsBlocked = true;
    await loseSaleAnswers(page, posts);
    await page.route("**/pos-api/api/v1/pos/sales/*", async (route) => {
      if (route.request().method() !== "GET" || !lookupsBlocked) return route.fallback();
      await route.abort("connectionreset");
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
      timeout: 60000,
    });
    lookupsBlocked = false;

    // Held after the first reload; the cashier reloads again without deciding.
    await reloadToSellFloor(page);
    await startCheckoutForOneItem(page);
    await expectHeldForDecision(page);
    await reloadToSellFloor(page);
    await startCheckoutForOneItem(page);
    await expectHeldForDecision(page);
    expect(posts).toHaveLength(1);

    // Signing out and in again does not end the decision either.
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
    await signOut(page);
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    await expectHeldForDecision(page);
    expect(posts).toHaveLength(1);
    await expectDeductedOnce(posts[0]!);

    // The customer really is buying again: one explicit decision, then exactly one more sale.
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await page.getByTestId("checkout-cash-received").fill("25");
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
    expect(posts).toHaveLength(2);
    expect(new Set(posts).size).toBe(2);
    await expectDeductedOnce(posts[0]!);
    await expectDeductedOnce(posts[1]!);
  });

  test("B6.1.2: two intentional identical purchases are two sales (real POS API)", async ({ page }) => {
    await openSellAsCashier(page);
    const saleIds: string[] = [];
    for (let purchase = 0; purchase < 2; purchase += 1) {
      if (purchase > 0) {
        await clientNavigate(page, "/sell");
        await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
      }
      await startCheckoutForOneItem(page);
      await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);
      await page.getByTestId("checkout-cash-received").fill("25");
      await page.getByTestId("checkout-confirm").click();
      await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
      saleIds.push(/\/sales\/([0-9a-f-]{36})\/summary/.exec(page.url())![1]!);
    }
    expect(new Set(saleIds).size).toBe(2);
    await expectDeductedOnce(saleIds[0]!);
    await expectDeductedOnce(saleIds[1]!);
  });

  test.describe("B6.1.1 with the service worker on", () => {
    // No Playwright routing here: Chromium bypasses the service worker for routed requests. The
    // delay sits in a proxy between the preview and the real POS API instead.
    test.use({ serviceWorkers: "allow" });
    test.skip(!SW_DELAY_PROXY_PORT, "Needs B611_SW_DELAY_PROXY_PORT and a preview proxied through it.");

    let proxy: DelayProxy;
    test.beforeAll(async () => {
      proxy = await startDelayProxy(Number(SW_DELAY_PROXY_PORT), POS_API);
    });
    test.afterAll(async () => {
      await proxy?.close();
    });
    test.beforeEach(() => {
      proxy.reset();
    });

    /** Waits until the production service worker controls the page, so API calls pass through it. */
    async function underServiceWorker(page: Page) {
      const active = await page.evaluate(() =>
        Promise.race([
          navigator.serviceWorker.ready.then((r) => Boolean(r.active)),
          new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 30000)),
        ]),
      );
      expect(active, "the POS service worker is active").toBe(true);
      if (!(await page.evaluate(() => navigator.serviceWorker.controller !== null))) {
        await page.reload();
        const startSelling = page.getByRole("button", { name: "Start selling" }).first();
        await expect(page.getByTestId("sell-floor").or(startSelling)).toBeVisible({ timeout: 30000 });
        if (await startSelling.isVisible()) {
          await startSelling.click();
          await expectSellEntryVisible(page);
        }
        await clientNavigate(page, "/sell");
        await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
      }
      expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
      await page.evaluate(() => performance.setResourceTimingBufferSize(10000));
    }

    /**
     * Whether each finished request whose path ends with `suffix` was answered through the service
     * worker (`workerStart` is set only when a worker handled the fetch).
     */
    async function answeredByWorker(page: Page, suffix: string) {
      return page.evaluate(
        (end) =>
          performance
            .getEntriesByType("resource")
            .filter((entry) => new URL(entry.name).pathname.endsWith(end))
            .map((entry) => (entry as PerformanceResourceTiming).workerStart > 0),
        suffix,
      );
    }

    async function replaceWithIdenticalCart(page: Page) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await clientNavigate(page, "/sell");
      await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30000 });
      await page.locator('[data-testid="sell-cart-clear"]:visible').first().click();
      await page.getByTestId("sell-cart-clear-confirm").getByRole("button", { name: "Clear cart" }).click();
      await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
      await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText("25");
    }

    async function expectOneDeduction(saleId: string) {
      await expect
        .poll(
          async () => {
            const result = (await ownerPosGet(`/api/v1/pos/inventory/${PRODUCT_ID}/movements?page=1&pageSize=50`)) as {
              items?: StockMovement[];
            };
            return (result.items ?? [])
              .filter((m) => m.sourceType === "Sale" && m.sourceId === saleId)
              .map((m) => `${m.movementType} ${m.quantityEffect}`);
          },
          { timeout: 30000 },
        )
        .toEqual(["SaleDeduction -1"]);
    }

    async function expectCartBUntouched(page: Page) {
      // Give the late answer time to (wrongly) act on cart B.
      await page.waitForTimeout(2000);
      expect(new URL(page.url()).pathname).toBe("/sell");
      await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
      await expect(page.getByText("Payment recorded. Sale completed.")).toHaveCount(0);
      await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText("25");
    }

    test("a delayed success through the service worker leaves cart B unchanged", async ({ page }) => {
      await openSellAsCashier(page);
      await underServiceWorker(page);
      await startCheckoutForOneItem(page);
      await page.getByTestId("checkout-cash-received").fill("50");
      proxy.holdPostAnswers = true;
      await page.getByTestId("checkout-confirm").click();
      await expect.poll(() => proxy.posts.length, { timeout: 30000 }).toBe(1);

      await replaceWithIdenticalCart(page);
      proxy.release();
      await expectOneDeduction(proxy.posts[0]!);
      await expectCartBUntouched(page);
      expect(proxy.posts).toHaveLength(1);
      await expect.poll(() => answeredByWorker(page, "/api/v1/pos/sales")).toEqual([true]);
    });

    test("B6.1.2: a lost response through the service worker is finished once by Check again", async ({ page }) => {
      await openSellAsCashier(page);
      await underServiceWorker(page);
      await startCheckoutForOneItem(page);
      await page.getByTestId("checkout-cash-received").fill("50");
      proxy.dropPostAnswers = true;
      proxy.failLookups = true;
      await page.getByTestId("checkout-confirm").click();
      await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
        timeout: 60000,
      });
      expect(proxy.posts).toHaveLength(1);

      proxy.dropPostAnswers = false;
      proxy.failLookups = false;
      await page.getByTestId("checkout-recovery-check").click();
      await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 60000 });
      expect(page.url()).toContain(proxy.posts[0]);
      expect(proxy.posts).toHaveLength(1);
      await expectOneDeduction(proxy.posts[0]!);
      const lookups = await answeredByWorker(page, `/api/v1/pos/sales/${proxy.posts[0]}`);
      expect(lookups.length).toBeGreaterThanOrEqual(1);
      expect(lookups.every(Boolean)).toBe(true);
    });

    test("B6.1.3: an undecided hold survives reloads through the service worker", async ({ page }) => {
      await openSellAsCashier(page);
      await underServiceWorker(page);
      await startCheckoutForOneItem(page);
      await page.getByTestId("checkout-cash-received").fill("50");
      proxy.dropPostAnswers = true;
      proxy.failLookups = true;
      await page.getByTestId("checkout-confirm").click();
      await expect(page.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown", {
        timeout: 60000,
      });
      proxy.dropPostAnswers = false;
      proxy.failLookups = false;

      for (let reload = 0; reload < 2; reload += 1) {
        await reloadToSellFloor(page);
        await underServiceWorker(page);
        await startCheckoutForOneItem(page);
        await expectHeldForDecision(page);
        const lookups = await answeredByWorker(page, `/api/v1/pos/sales/${proxy.posts[0]}`);
        expect(lookups.length).toBeGreaterThanOrEqual(1);
        expect(lookups.every(Boolean)).toBe(true);
      }
      expect(proxy.posts).toHaveLength(1);
      await expectOneDeduction(proxy.posts[0]!);
    });

    test("a delayed reconciliation through the service worker leaves cart B unchanged", async ({ page }) => {
      await openSellAsCashier(page);
      await underServiceWorker(page);
      await startCheckoutForOneItem(page);
      await page.getByTestId("checkout-cash-received").fill("50");
      proxy.dropPostAnswers = true;
      proxy.holdLookups = true;
      await page.getByTestId("checkout-confirm").click();
      await expect.poll(() => proxy.lookups.length, { timeout: 30000 }).toBeGreaterThanOrEqual(1);

      await replaceWithIdenticalCart(page);
      proxy.release();
      await expectOneDeduction(proxy.posts[0]!);
      await expectCartBUntouched(page);
      expect(proxy.posts).toHaveLength(1);
      const lookups = await answeredByWorker(page, `/api/v1/pos/sales/${proxy.posts[0]}`);
      expect(lookups.length).toBeGreaterThanOrEqual(1);
      expect(lookups.every(Boolean)).toBe(true);
    });
  });

  test("manual GCash requires a reference; online/provider channels are not offered", async ({ page }) => {
    await openSellAsCashier(page);
    await startCheckoutForOneItem(page);
    const cards = page.getByTestId("checkout-payment-cards");
    await choosePayment(page, "checkout-pay-gcash");
    await expect(cards.getByRole("radio")).not.toContainText([/card|debit|online|paymongo|xendit/i]);
    await expect(page.getByTestId("checkout-no-provider-gcash")).toBeAttached();
    await expect(page.getByTestId("checkout-gcash-panel")).toBeVisible();
    await expect(page.getByTestId("checkout-gcash-reference")).toHaveAttribute("aria-required", "true");
    await page.getByTestId("checkout-gcash-reference").fill("GC-B45-0001");
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
    await expectSaleDeductedOne(page);
  });

  test("a Consumer session never authorizes Business pages in the browser", async ({ page, context }) => {
    const consumer = await apiLogin(OWNER, PASSWORD, CONSUMER_HOST);
    const consumerSession = cookieValue(consumer.setCookies, CONSUMER_SESSION_COOKIE);
    expect(consumerSession).toBeTruthy();
    for (const name of [CONSUMER_SESSION_COOKIE, BUSINESS_SESSION_COOKIE]) {
      await context.clearCookies();
      await context.addCookies([{ name, value: consumerSession!, domain: BUSINESS_HOST, path: "/", httpOnly: true }]);
      await page.goto("/workspace");
      await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
    }
  });

  test("Business sign-out is independent of Consumer and a renewed session replaces the old one", async ({ page, context }) => {
    const consumer = await apiLogin(OWNER, PASSWORD, CONSUMER_HOST);
    const consumerCookie = `${CONSUMER_SESSION_COOKIE}=${cookieValue(consumer.setCookies, CONSUMER_SESSION_COOKIE)}`;

    await signInAs(page, OWNER, PASSWORD);
    const first = await businessSessionCookie(context);
    expect(first).toBeTruthy();
    await signOut(page);
    await expect
      .poll(
        async () =>
          (
            await apiRequest(PLATFORM_API, "GET", "/api/v1/platform/auth/me", BUSINESS_HOST, {
              cookie: `${BUSINESS_SESSION_COOKIE}=${first!.value}`,
            })
          ).status,
        { message: "signed-out Business session is revoked", timeout: 15000 },
      )
      .toBe(401);
    await expect.poll(async () => (await businessSessionCookie(context))?.value ?? null, { timeout: 15000 }).toBeNull();
    const consumerStillValid = await apiRequest(PLATFORM_API, "GET", "/api/v1/platform/auth/me", CONSUMER_HOST, {
      cookie: consumerCookie,
    });
    expect(consumerStillValid.status, "Business sign-out leaves the Consumer session alone").toBe(200);

    await page.goto("/workspace");
    await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
    await signInAs(page, OWNER, PASSWORD);
    const renewed = await businessSessionCookie(context);
    expect(renewed?.value).toBeTruthy();
    expect(renewed!.value).not.toBe(first!.value);
    await page.reload();
    await expect(page.getByTestId("sign-in-page")).toHaveCount(0);
  });
});

test.describe.serial("B4+B5 cross-application (real Pinoy One)", () => {
  test.skip(!PINOY_ONE_ORIGIN, "B45_PINOY_ONE_ORIGIN is not set");
  test.describe.configure({ timeout: 120_000 });

  test("Business hands off to Pinoy One; the real Consumer app redeems the ticket", async ({ page, context }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await useLightTheme(page);
    await signInAs(page, OWNER, PASSWORD);
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    const business = await businessSessionCookie(context);

    const establish = page.waitForRequest((r) => r.url().startsWith(`${PINOY_ONE_ORIGIN}/session/establish`));
    await page.getByTestId("account-menu-trigger").first().click();
    await page.getByTestId("account-open-pinoy-one").click();
    const ticketUrl = new URL((await establish).url());
    expect([...ticketUrl.searchParams.keys()]).toEqual(["ticket"]);
    await page.waitForURL((url) => url.origin === PINOY_ONE_ORIGIN && !url.pathname.startsWith("/session/establish"), {
      timeout: 60000,
    });
    expect(new URL(page.url()).pathname).not.toMatch(/sign-in/);
    expect(page.url()).not.toContain("ticket=");

    const consumerCookies = await context.cookies(PINOY_ONE_ORIGIN);
    const consumer = consumerCookies.find((c) => c.name === CONSUMER_SESSION_COOKIE);
    expect(consumer?.domain).toBe(CONSUMER_HOST);
    expect(consumerCookies.some((c) => c.name === BUSINESS_SESSION_COOKIE)).toBe(false);
    expect(consumer!.value).not.toBe(business!.value);

    const reused = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/web-handoff/redeem", CONSUMER_HOST, {
      body: { ticket: ticketUrl.searchParams.get("ticket") },
    });
    expect(reused.status, "a redeemed ticket cannot be replayed").not.toBe(200);
    expect((await businessSessionCookie(context))?.value).toBe(business!.value);
  });

  test("Pinoy One hands off to Business; the Business app redeems into an organization session", async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await useLightTheme(page);
    // Same-origin calls from the real Pinoy One page (its Vite proxy forwards to the Platform API).
    await page.goto(`${PINOY_ONE_ORIGIN}/`);
    const handoff = await page.evaluate(
      async ({ owner, password, organizationId }) => {
        const json = { "Content-Type": "application/json" };
        const login = await fetch("/platform-api/api/v1/platform/auth/login", {
          method: "POST",
          credentials: "include",
          headers: json,
          body: JSON.stringify({ usernameOrEmail: owner, password }),
        });
        const xsrf = (await (await fetch("/platform-api/api/v1/platform/antiforgery/token", { credentials: "include" })).json()) as {
          token: string;
        };
        const created = await fetch("/platform-api/api/v1/platform/auth/web-handoff", {
          method: "POST",
          credentials: "include",
          headers: { ...json, "X-XSRF-TOKEN": xsrf.token },
          body: JSON.stringify({ targetApp: "organization", organizationId, returnPath: null }),
        });
        const body = created.ok ? ((await created.json()) as { ticket: string }) : null;
        return { login: login.status, created: created.status, ticket: body?.ticket ?? "" };
      },
      { owner: OWNER, password: PASSWORD, organizationId: ORG_ID },
    );
    expect(handoff.login).toBe(200);
    expect(handoff.created).toBe(200);
    const ticket = handoff.ticket;

    await page.goto(`/session/establish?ticket=${encodeURIComponent(ticket)}`);
    await page.waitForURL((url) => !url.pathname.startsWith("/session/establish"), { timeout: 60000 });
    await completeOfflinePinSetupIfNeeded(page);
    expect(new URL(page.url()).pathname).not.toMatch(/sign-in|no-business/);
    expect(page.url()).not.toContain("ticket=");
    const business = await businessSessionCookie(context);
    expect(business?.domain).toBe(BUSINESS_HOST);
    const consumer = (await context.cookies(PINOY_ONE_ORIGIN)).find((c) => c.name === CONSUMER_SESSION_COOKIE);
    expect(consumer).toBeTruthy();
    expect(consumer!.value).not.toBe(business!.value);
  });

  test("seller fulfils a customer order placed from Pinoy One", async ({ page }) => {
    const submitted = await submittedPickupOrder();
    test.skip(!submitted, "no submitted Pinoy One pickup order is waiting");
    const orderId = submitted!.orderId ?? submitted!.id!;

    await page.setViewportSize({ width: 1280, height: 900 });
    await useLightTheme(page);
    await signInAs(page, OWNER, PASSWORD);
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    await clientNavigate(page, "/orders");
    await expect(page.getByTestId("seller-orders-page")).toBeVisible({ timeout: 30000 });
    await clientNavigate(page, `/orders/${orderId}`);
    await expect(page.getByTestId("seller-order-detail-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("seller-order-lines")).toContainText("B45 Soda");

    const step = async (action: string) => {
      const button = page.getByTestId(`seller-action-${action}`);
      await expect(button).toBeEnabled({ timeout: 30000 });
      await button.click();
      await expect(button).toBeHidden({ timeout: 30000 });
    };
    if (await page.getByTestId("seller-action-accept").isVisible()) await step("accept");
    // Acceptance moves fulfilment straight to Preparing; Start preparing only shows for Pending.
    const startPreparing = page.getByTestId("seller-action-startpreparing");
    if (await startPreparing.isVisible()) await step("startpreparing");
    await step("markready");
    await expect(page.getByTestId("collect-needs-payment")).toBeVisible();
    await expect(page.getByTestId("seller-action-markcollected")).toHaveCount(0);

    if (submitted!.paymentMethod === "Cash") {
      await page.getByTestId("cash-received-input").fill("1000");
      await page.getByTestId("confirm-cash-received").click();
      await expect(page.getByTestId("seller-change")).toBeVisible({ timeout: 30000 });
    } else {
      await page.getByTestId("gcash-reference-input").fill(`B45${Date.now()}`);
      await page.getByTestId("confirm-gcash-received").click();
    }
    await expect(page.getByTestId("seller-payment-status")).toContainText(/paid/i, { timeout: 30000 });
    await step("markcollected");
    await step("complete");

    const final = (await ownerPosGet(`/api/v1/pos/organizations/${ORG_ID}/customer-orders/${orderId}`)) as {
      status: string;
      paymentStatus: string;
    };
    expect(final.status).toBe("Completed");
    expect(final.paymentStatus).toBe("Paid");
  });
});
