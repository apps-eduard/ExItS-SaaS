/**
 * Stage B5 — authenticated Business application workflows against real Platform and POS APIs.
 *
 * Runs only against a disposable stack (synthetic LocalValidation Full seed) served on the isolated
 * Business host. Required environment:
 *   POS_WEB_E2E_BASE_URL     e.g. http://pos.exits.localhost:2031 (Vite proxies to the disposable APIs)
 *   B5_E2E_PLATFORM_API      e.g. http://127.0.0.1:6388 (direct, for host-isolation probes and owner setup)
 *   B5_E2E_POS_API           e.g. http://127.0.0.1:6390 (direct, for owner catalog/register setup)
 *   B5_E2E_PASSWORD          synthetic LocalValidation shared password
 *   B5_E2E_STAFF_LOGIN       generated staff login of the seeded cashier (local@ORG######)
 *   B5_E2E_PINOY_ONE_ORIGIN  the Pinoy One origin the dev server was started with
 * Never point it at Local Validation (5177 / 8091) or a shared database.
 */
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import http from "node:http";
import { assertNoHorizontalOverflow } from "./helpers";
import { clientNavigate, completeOfflinePinSetupIfNeeded, expectSellEntryVisible } from "./mock-bound-session";
import { FIXED_INSTALL_ID, seedInstallationId } from "./mock-sell-ready";

const BASE = process.env.POS_WEB_E2E_BASE_URL?.trim() ?? "";
const PLATFORM_API = process.env.B5_E2E_PLATFORM_API?.trim() ?? "";
const POS_API = process.env.B5_E2E_POS_API?.trim() ?? "";
const PASSWORD = process.env.B5_E2E_PASSWORD?.trim() ?? "";
const STAFF_LOGIN = process.env.B5_E2E_STAFF_LOGIN?.trim() ?? "";
const PINOY_ONE_ORIGIN = process.env.B5_E2E_PINOY_ONE_ORIGIN?.trim() ?? "";

const BUSINESS_HOST = "pos.exits.localhost";
const CONSUMER_HOST = "one.exits.localhost";
const BUSINESS_SESSION_COOKIE = ".ExItS.Business.Session";
const CONSUMER_SESSION_COOKIE = ".ExItS.Consumer.Session";

const configured =
  BASE.length > 0 &&
  PLATFORM_API.length > 0 &&
  POS_API.length > 0 &&
  PASSWORD.length > 0 &&
  STAFF_LOGIN.length > 0 &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  !/:(8091|5288)\b/.test(PLATFORM_API) &&
  !/:(8092|5290)\b/.test(POS_API);

test.skip(!configured, "B5 authenticated E2E requires a disposable stack (see file header).");
test.use({ baseURL: BASE, serviceWorkers: "block" });

type ApiResult = { status: number; setCookies: string[]; body: string };
type HttpMethod = "GET" | "POST" | "PUT";
type RequestOptions = { body?: unknown; cookie?: string; headers?: Record<string, string> };

function platformApi(method: HttpMethod, path: string, host: string, options: RequestOptions = {}) {
  return apiRequest(PLATFORM_API, method, path, host, options);
}

function apiRequest(
  base: string,
  method: HttpMethod,
  path: string,
  host: string,
  options: RequestOptions = {},
): Promise<ApiResult> {
  const target = new URL(path, base);
  const payload = options.body === undefined ? undefined : JSON.stringify(options.body);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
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
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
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
    if (payload) {
      req.write(payload);
    }
    req.end();
  });
}

/** Owner session on the Business host, used to perform Administration setup through the real Platform API. */
async function businessOwnerSession(username: string) {
  const jar = new Map<string, string>();
  const remember = (setCookies: string[]) => {
    for (const header of setCookies) {
      const [pair] = header.split(";");
      const separator = pair.indexOf("=");
      if (separator > 0) {
        jar.set(pair.slice(0, separator).trim(), pair.slice(separator + 1).trim());
      }
    }
  };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
  const login = await platformApi("POST", "/api/v1/platform/auth/login", BUSINESS_HOST, {
    body: { usernameOrEmail: username, password: PASSWORD },
  });
  expect(login.status, `${username} signs in on the Business host`).toBe(200);
  remember(login.setCookies);
  const tokenResponse = await platformApi("GET", "/api/v1/platform/antiforgery/token", BUSINESS_HOST, {
    cookie: cookie(),
  });
  remember(tokenResponse.setCookies);
  const xsrf = (JSON.parse(tokenResponse.body || "{}") as { token?: string }).token ?? "";
  const platform = (method: HttpMethod, path: string, body?: unknown) =>
    platformApi(method, path, BUSINESS_HOST, {
      body,
      cookie: cookie(),
      headers: { "X-XSRF-TOKEN": xsrf },
    });
  /** POS calls carry the product bearer token and, like the browser, the Business session cookie. */
  const pos = async (organizationId: string, branchId: string) => {
    const issued = await platform("POST", "/api/v1/platform/auth/token", {
      grantType: "session",
      organizationId,
      productCode: "pinoy-business-pos",
    });
    expect(issued.status).toBe(200);
    const accessToken = (JSON.parse(issued.body) as { accessToken: string }).accessToken;
    return (method: HttpMethod, path: string, body?: unknown) =>
      apiRequest(POS_API, method, path, BUSINESS_HOST, {
        body,
        cookie: cookie(),
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-Pos-Organization-Id": organizationId,
          "X-Pos-Branch-Id": branchId,
        },
      });
  };
  return { platform, pos };
}

type SeedIdentity = { username: string; userId: string; organizationId: string | null };
type SellSetup = { organizationId: string; branchId: string; productId: string };

const SELL_PRODUCT_SKU = "B5-E2E-SODA";

/**
 * A fresh synthetic seed has no branch, staff branch assignment, POS role grant, registered device, register
 * or catalog. The owner performs that Administration setup (idempotently) through the real APIs so the
 * staff cashier can open a shift and sell.
 */
async function ensureCashierCanSell(): Promise<SellSetup> {
  const seed = await platformApi("GET", "/api/v1/platform/local-validation/seed-identities", BUSINESS_HOST);
  expect(seed.status).toBe(200);
  const identities = JSON.parse(seed.body) as SeedIdentity[];
  const owner = identities.find((i) => i.username === "maria.santos");
  const cashier = identities.find((i) => i.username === "carlo.reyes");
  expect(owner?.organizationId).toBeTruthy();
  expect(cashier?.organizationId).toBe(owner?.organizationId);
  const orgId = owner!.organizationId!;
  const session = await businessOwnerSession("maria.santos");
  const api = session.platform;

  let branches = await api("GET", `/api/v1/platform/organizations/${orgId}/branches`);
  expect(branches.status).toBe(200);
  if ((JSON.parse(branches.body) as unknown[]).length === 0) {
    const created = await api("POST", `/api/v1/platform/organizations/${orgId}/branches`, {
      code: "MAIN",
      name: "Main Branch",
      city: "Quezon City",
      countryCode: "PH",
      timeZoneId: "Asia/Manila",
      pickupEnabled: false,
      deliveryEnabled: false,
      customerOrderingEnabled: false,
      branchType: "Retail",
    });
    expect(created.status).toBe(201);
    branches = await api("GET", `/api/v1/platform/organizations/${orgId}/branches`);
  }
  const branchId = (JSON.parse(branches.body) as { id: string }[])[0].id;

  const members = await api("GET", `/api/v1/platform/organizations/${orgId}/members?take=50`);
  expect(members.status).toBe(200);
  const membership = (JSON.parse(members.body) as { items: { id: string; userId: string }[] }).items.find(
    (m) => m.userId === cashier!.userId,
  );
  expect(membership).toBeTruthy();
  const assigned = await api(
    "PUT",
    `/api/v1/platform/organizations/${orgId}/members/${membership!.id}/branch-assignments`,
    { scope: "AllActive", branchIds: [], areaIds: [] },
  );
  expect(assigned.status).toBe(200);

  const granted = await api(
    "PUT",
    `/api/v1/organizations/${orgId}/product-local-roles/users/${cashier!.userId}`,
    { productCode: "pinoy-business-pos", roleCode: "Cashier", reason: "B5 synthetic E2E setup" },
  );
  expect(granted.status).toBe(200);

  const devices = await api("GET", `/api/v1/platform/organizations/${orgId}/pos-devices`);
  expect(devices.status).toBe(200);
  if (!devices.body.includes(FIXED_INSTALL_ID)) {
    const registered = await api("POST", `/api/v1/platform/organizations/${orgId}/pos-devices/register`, {
      branchId,
      installationDeviceId: FIXED_INSTALL_ID,
      friendlyName: "B5 E2E browser",
      platform: "Browser",
    });
    expect(registered.status).toBe(200);
  }

  const pos = await session.pos(orgId, branchId);
  const registers = await pos("GET", "/api/v1/pos/registers");
  expect(registers.status).toBe(200);
  if ((JSON.parse(registers.body) as { items: unknown[] }).items.length === 0) {
    expect((await pos("POST", "/api/v1/pos/registers", { name: "Counter 1" })).status).toBe(201);
  }

  const products = await pos("GET", `/api/v1/pos/catalog/products?search=${SELL_PRODUCT_SKU}`);
  expect(products.status).toBe(200);
  let productId = (JSON.parse(products.body) as { items: { productId: string; sku: string | null }[] }).items.find(
    (p) => p.sku === SELL_PRODUCT_SKU,
  )?.productId;
  if (!productId) {
    const created = await pos("POST", "/api/v1/pos/catalog/products", {
      name: "B5 E2E Soda",
      unitOfMeasure: "Piece",
      sellingPrice: 25,
      sku: SELL_PRODUCT_SKU,
    });
    expect(created.status).toBe(201);
    productId = (JSON.parse(created.body) as { productId: string }).productId;
  }
  return { organizationId: orgId, branchId, productId };
}

function cookieValue(setCookies: string[], name: string): string | null {
  for (const header of setCookies) {
    const [pair] = header.split(";");
    const separator = pair.indexOf("=");
    if (separator > 0 && pair.slice(0, separator).trim() === name) {
      return pair.slice(separator + 1).trim();
    }
  }
  return null;
}

async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "exits.pos-client.ui-preferences.v1",
      JSON.stringify({ theme: value, locale: "en" }),
    );
  }, theme);
}

async function signIn(page: Page, login: string) {
  await page.goto("/sign-in");
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 30000 });
  await page.getByLabel("Email or staff login").fill(login);
  await page.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 60000 });
  await completeOfflinePinSetupIfNeeded(page);
}

async function expectIsolatedBusinessSession(context: BrowserContext, page: Page) {
  const cookies = await context.cookies(BASE);
  const session = cookies.find((c) => c.name === BUSINESS_SESSION_COOKIE);
  expect(session, "the Business host must hold its own session cookie").toBeTruthy();
  expect(session!.httpOnly).toBe(true);
  expect(session!.domain).toBe(BUSINESS_HOST);
  expect(cookies.some((c) => c.name === CONSUMER_SESSION_COOKIE)).toBe(false);
  expect(cookies.some((c) => c.name === ".ExItS.Platform.Auth")).toBe(false);
  const scriptVisible = await page.evaluate(() => document.cookie);
  expect(scriptVisible).not.toContain("Session");
}

async function expectBusinessOnlyChrome(page: Page, theme: "light" | "dark") {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(page.locator('[data-exits-experience="business"]').first()).toBeAttached();
  await expect(page.locator('[data-exits-experience="personal"]')).toHaveCount(0);
  await expect(
    page.locator('a[href^="/personal"], a[href^="/store/"], a[href^="/connect"]'),
  ).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
}

async function expectRoutedPage(page: Page, path: string) {
  await clientNavigate(page, path);
  await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}$`));
  await expect(page.getByRole("heading", { name: "Page not found" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sign in" })).toHaveCount(0);
}

test.describe.serial("B5 authenticated Business application", () => {
  test("owner signs in on the Business host and reaches Administration, inventory and seller orders (desktop, light)", async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await useTheme(page, "light");
    await signIn(page, "maria.santos");
    await expect(page).toHaveURL(/\/workspace$/, { timeout: 60000 });
    await expect(page.getByTestId("workspace-destination-manage_business")).toBeVisible({
      timeout: 30000,
    });
    await expectIsolatedBusinessSession(context, page);

    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    await expectBusinessOnlyChrome(page, "light");

    for (const path of ["/inventory", "/orders", "/catalog", "/customers", "/reports"]) {
      await expectRoutedPage(page, path);
    }

    await page.reload();
    await expect(page.getByRole("heading", { name: "Sign in" })).toHaveCount(0);
    await expectIsolatedBusinessSession(context, page);
  });

  test("owner hands off to Pinoy One with a one-time ticket only (tablet, dark)", async ({ page }) => {
    test.skip(!PINOY_ONE_ORIGIN, "B5_E2E_PINOY_ONE_ORIGIN not set");
    await page.setViewportSize({ width: 820, height: 1180 });
    await useTheme(page, "dark");
    let landed: URL | null = null;
    await page.route(`${PINOY_ONE_ORIGIN}/**`, async (route) => {
      landed = new URL(route.request().url());
      await route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>Pinoy One</body></html>" });
    });
    await signIn(page, "maria.santos");
    await expect(page).toHaveURL(/\/workspace$/, { timeout: 60000 });
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible({ timeout: 30000 });
    await expectBusinessOnlyChrome(page, "dark");

    await page.getByTestId("account-menu-trigger").first().click();
    await page.getByTestId("account-open-pinoy-one").click();
    await expect.poll(() => landed?.toString() ?? "", { timeout: 30000 }).toContain("/session/establish");
    const url = landed as unknown as URL;
    expect(url.origin).toBe(PINOY_ONE_ORIGIN);
    expect([...url.searchParams.keys()]).toEqual(["ticket"]);
    expect(url.searchParams.get("ticket")?.length ?? 0).toBeGreaterThan(16);
  });

  test("org-scoped staff cashier opens a shift and completes a cash sale (mobile, dark)", async ({
    page,
    context,
  }) => {
    const setup = await ensureCashierCanSell();
    await page.setViewportSize({ width: 390, height: 844 });
    await useTheme(page, "dark");
    await seedInstallationId(page);
    await signIn(page, STAFF_LOGIN);
    await expect(page).toHaveURL(/\/workspace$/, { timeout: 60000 });
    await expect(page.getByText("Your role: Cashier")).toBeVisible({ timeout: 30000 });
    await page.getByRole("button", { name: "Start selling" }).first().click();
    await expectSellEntryVisible(page);
    await expectIsolatedBusinessSession(context, page);
    await expectBusinessOnlyChrome(page, "dark");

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

    await page.getByTestId(`sell-product-${setup.productId}`).click();
    await page.getByTestId("sell-cart-bar").click();
    await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("checkout-amount-to-pay")).toContainText("25");
    await page.getByTestId("checkout-cash-received").fill("50");
    await expect(page.getByTestId("checkout-change")).toContainText("25");
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("summary-sale-number")).not.toHaveText("");
    await expectBusinessOnlyChrome(page, "dark");

    await page.getByTestId("account-menu-trigger").first().click();
    await expect(page.getByTestId("account-open-pinoy-one")).toHaveCount(0);
  });

  test("a Personal-only account lands on No business (tablet, light)", async ({ page, context }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await useTheme(page, "light");
    await signIn(page, "luis.navarro");
    await expect(page).toHaveURL(/\/no-business$/, { timeout: 60000 });
    await expect(page.getByTestId("no-business")).toBeVisible();
    if (PINOY_ONE_ORIGIN) {
      await expect(page.getByTestId("no-business-open-pinoy-one")).toBeVisible();
    }
    await expectIsolatedBusinessSession(context, page);
    await expectBusinessOnlyChrome(page, "light");

    await clientNavigate(page, "/personal");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });

  test("Consumer sessions never authorize the Business host, and Business sessions stay on it", async () => {
    const consumerLogin = await platformApi("POST", "/api/v1/platform/auth/login", CONSUMER_HOST, {
      body: { usernameOrEmail: "maria.santos", password: PASSWORD },
    });
    expect(consumerLogin.status).toBe(200);
    const consumerSession = cookieValue(consumerLogin.setCookies, CONSUMER_SESSION_COOKIE);
    expect(consumerSession, "Consumer host writes only the Consumer session cookie").toBeTruthy();
    expect(cookieValue(consumerLogin.setCookies, BUSINESS_SESSION_COOKIE)).toBeNull();

    const consumerOnConsumer = await platformApi("GET", "/api/v1/platform/auth/me", CONSUMER_HOST, {
      cookie: `${CONSUMER_SESSION_COOKIE}=${consumerSession}`,
    });
    expect(consumerOnConsumer.status).toBe(200);

    // Presented under its own name or relabelled as the Business cookie, a Consumer session is refused.
    for (const name of [CONSUMER_SESSION_COOKIE, BUSINESS_SESSION_COOKIE]) {
      const probe = await platformApi("GET", "/api/v1/platform/auth/me", BUSINESS_HOST, {
        cookie: `${name}=${consumerSession}`,
      });
      expect(probe.status, `Consumer session as ${name} on the Business host`).toBe(401);
    }

    const businessLogin = await platformApi("POST", "/api/v1/platform/auth/login", BUSINESS_HOST, {
      body: { usernameOrEmail: "maria.santos", password: PASSWORD },
    });
    expect(businessLogin.status).toBe(200);
    const businessSession = cookieValue(businessLogin.setCookies, BUSINESS_SESSION_COOKIE);
    expect(businessSession).toBeTruthy();
    expect(cookieValue(businessLogin.setCookies, CONSUMER_SESSION_COOKIE)).toBeNull();
    expect(businessLogin.setCookies.join("\n")).not.toMatch(/domain=/i);

    const businessOnBusiness = await platformApi("GET", "/api/v1/platform/auth/me", BUSINESS_HOST, {
      cookie: `${BUSINESS_SESSION_COOKIE}=${businessSession}`,
    });
    expect(businessOnBusiness.status).toBe(200);

    for (const name of [BUSINESS_SESSION_COOKIE, CONSUMER_SESSION_COOKIE]) {
      const probe = await platformApi("GET", "/api/v1/platform/auth/me", CONSUMER_HOST, {
        cookie: `${name}=${businessSession}`,
      });
      expect(probe.status, `Business session as ${name} on the Consumer host`).toBe(401);
    }
  });
});
