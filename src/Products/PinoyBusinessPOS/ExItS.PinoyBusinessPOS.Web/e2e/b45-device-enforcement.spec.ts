/**
 * R-174 — POS device authorization for isolated Business-host sessions, against the real Platform/POS APIs on the
 * disposable stack (`tools/Start-IsolatedApplicationStack.ps1`). Nothing is route-mocked.
 *
 * Same environment as b45-business-acceptance.spec.ts, plus:
 *   B45_DEVICE_ENFORCEMENT       "enabled"  — POS API started with -EnforceDeviceAuthorization
 *                                "disabled" — default Web/PWA policy (PosDeviceAuthorization__EnforcementEnabled=false)
 *   B45_INSTALLATION_DEVICE_ID   installation id registered by the fixtures
 *   B45_ADMIN                    seeded Platform Administrator (admin host only)
 * Never point it at Local Validation (5177 / 8091) or a shared database.
 */
import { expect, test, type Page, type Response } from "@playwright/test";
import http from "node:http";
import { randomUUID } from "node:crypto";
import { completeOfflinePinSetupIfNeeded, expectSellEntryVisible, clientNavigate } from "./mock-bound-session";
import { seedInstallationId } from "./mock-sell-ready";

const env = (name: string) => process.env[name]?.trim() ?? "";
const BASE = env("POS_WEB_E2E_BASE_URL");
const PLATFORM_API = env("B45_PLATFORM_API");
const POS_API = env("B45_POS_API");
const PASSWORD = env("B45_PASSWORD");
const OWNER = env("B45_OWNER");
const ADMIN = env("B45_ADMIN");
const CASHIER_LOGIN = env("B45_CASHIER_LOGIN");
const CASHIER_PASSWORD = env("B45_CASHIER_PASSWORD");
const ORG_ID = env("B45_ORG_ID");
const BRANCH_ID = env("B45_BRANCH_ID");
const PRODUCT_ID = env("B45_PRODUCT_ID");
const REGISTERED_INSTALLATION = env("B45_INSTALLATION_DEVICE_ID");
const ENFORCEMENT = env("B45_DEVICE_ENFORCEMENT");

const BUSINESS_HOST = "pos.exits.localhost";
const CONSUMER_HOST = "one.exits.localhost";
const ADMIN_HOST = "admin.exits.localhost";
const BUSINESS_SESSION_COOKIE = ".ExItS.Business.Session";

const configured =
  [BASE, PLATFORM_API, POS_API, PASSWORD, OWNER, ADMIN, CASHIER_LOGIN, CASHIER_PASSWORD, ORG_ID, BRANCH_ID, PRODUCT_ID, REGISTERED_INSTALLATION].every(
    (v) => v.length > 0,
  ) &&
  (ENFORCEMENT === "enabled" || ENFORCEMENT === "disabled") &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  !/:(8091|5288)\b/.test(PLATFORM_API) &&
  !/:(8092|5290)\b/.test(POS_API);

test.skip(!configured, "R-174 device enforcement requires the disposable isolated stack (see file header).");
test.use({ baseURL: BASE, serviceWorkers: "block" });

type ApiResult = { status: number; setCookies: string[]; body: string };

function apiRequest(
  base: string,
  method: "GET" | "POST",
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

function sessionFrom(setCookies: string[]): string {
  for (const header of setCookies) {
    const [pair] = header.split(";");
    const i = pair.indexOf("=");
    if (i > 0 && /^\.ExItS\.(Consumer|Business|Admin)\.Session$/.test(pair.slice(0, i).trim())) return pair.slice(i + 1).trim();
  }
  throw new Error("No application session cookie was issued.");
}

async function login(username: string, host: string) {
  const result = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/login", host, {
    body: { usernameOrEmail: username, password: PASSWORD },
  });
  expect(result.status, `${username} signs in on ${host}`).toBe(200);
  return sessionFrom(result.setCookies);
}

/** POSTs to Platform as the Business application (session cookie + antiforgery), like the Business UI. */
async function businessPlatformPost(cookie: string, path: string, body: unknown): Promise<ApiResult> {
  const xsrf = await apiRequest(PLATFORM_API, "GET", "/api/v1/platform/antiforgery/token", BUSINESS_HOST, { cookie });
  const xsrfCookie = xsrf.setCookies.map((c) => c.split(";")[0]).join("; ");
  const token = (JSON.parse(xsrf.body || "{}") as { token?: string }).token ?? "";
  return apiRequest(PLATFORM_API, "POST", path, BUSINESS_HOST, {
    cookie: [cookie, xsrfCookie].filter(Boolean).join("; "),
    headers: { "X-XSRF-TOKEN": token },
    body,
  });
}

let ownerCookie = "";
async function ownerPlatformPost(path: string, body: unknown): Promise<ApiResult> {
  ownerCookie ||= `${BUSINESS_SESSION_COOKIE}=${await login(OWNER, BUSINESS_HOST)}`;
  return businessPlatformPost(ownerCookie, path, body);
}

/**
 * The cashier's own Business session posts a sale straight to the POS API with the given installation id, exactly as
 * the Business Web would (Business session cookie + product Bearer token + device header).
 */
async function cashierPostsSaleFrom(installationDeviceId: string): Promise<ApiResult> {
  const login = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/login", BUSINESS_HOST, {
    body: { usernameOrEmail: CASHIER_LOGIN, password: CASHIER_PASSWORD },
  });
  expect(login.status, "cashier signs in on the Business host").toBe(200);
  const cookie = `${BUSINESS_SESSION_COOKIE}=${sessionFrom(login.setCookies)}`;
  const issued = await businessPlatformPost(cookie, "/api/v1/platform/auth/token", {
    grantType: "session",
    organizationId: ORG_ID,
    productCode: "pinoy-business-pos",
  });
  expect(issued.status, "cashier product token").toBe(200);
  const bearer = (JSON.parse(issued.body) as { accessToken: string }).accessToken;
  return apiRequest(POS_API, "POST", "/api/v1/pos/sales", BUSINESS_HOST, {
    cookie,
    headers: {
      Authorization: `Bearer ${bearer}`,
      "X-Pos-Organization-Id": ORG_ID,
      "X-Pos-Branch-Id": BRANCH_ID,
      "X-Pos-Installation-Device-Id": installationDeviceId,
    },
    body: {},
  });
}

function errorCodeIn(result: ApiResult): string | undefined {
  try {
    return (JSON.parse(result.body) as { errorCode?: string }).errorCode;
  } catch {
    return undefined;
  }
}

/** With enforcement on, the Business Web blocks Pay before any sale request is sent. */
async function expectCheckoutBlocked(page: Page) {
  await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
  await page.getByTestId("sell-cart-bar").click();
  await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
  await expect(page.getByTestId("sell-cart-sheet").getByTestId("sell-pay")).toBeDisabled({ timeout: 30000 });
}

/** Registers a separate installation for this run and revokes it through the governed owner flow. */
async function registerAndRevokeInstallation(installationDeviceId: string) {
  const base = `/api/v1/platform/organizations/${ORG_ID}`;
  const registered = await ownerPlatformPost(`${base}/pos-devices/register`, {
    branchId: BRANCH_ID,
    installationDeviceId,
    friendlyName: `R-174 revoked ${installationDeviceId.slice(0, 8)}`,
    platform: "Browser",
  });
  expect(registered.status, registered.body).toBe(200);
  const deviceId = (JSON.parse(registered.body) as { id?: string; posDeviceId?: string }).id
    ?? (JSON.parse(registered.body) as { posDeviceId?: string }).posDeviceId;
  expect(deviceId).toBeTruthy();
  const stepUp = await ownerPlatformPost(`${base}/governance/step-up`, {
    actionCode: "platform.pos_device.revoke",
    targetType: "PosDevice",
    targetId: deviceId,
    currentPassword: PASSWORD,
  });
  expect(stepUp.status, stepUp.body).toBe(200);
  const stepUpToken = (JSON.parse(stepUp.body) as { stepUpToken: string }).stepUpToken;
  const revoked = await ownerPlatformPost(`${base}/pos-devices/${deviceId}/revoke`, {
    reason: "R-174 verification on the disposable stack",
    stepUpToken,
  });
  expect(revoked.status, revoked.body).toBe(200);
}

async function openSellAsCashier(page: Page, installationDeviceId: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedInstallationId(page, installationDeviceId);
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

/** Cash checkout for one item; returns the POS sale response the browser received. */
async function cashCheckout(page: Page): Promise<Response> {
  await page.getByTestId(`sell-product-${PRODUCT_ID}`).click();
  await page.getByTestId("sell-cart-bar").click();
  await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
  await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30000 });
  await page.getByTestId("checkout-cash-received").fill("50");
  const saleResponse = page.waitForResponse(
    (r) => r.request().method() === "POST" && /\/api\/v1\/pos\/sales$/.test(new URL(r.url()).pathname),
    { timeout: 30000 },
  );
  await page.getByTestId("checkout-confirm").click();
  return saleResponse;
}

test.describe.serial(`R-174 device authorization on the Business host (enforcement ${ENFORCEMENT})`, () => {
  test.describe.configure({ timeout: 150_000 });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("exits.pos-client.ui-preferences.v1", JSON.stringify({ theme: "light", locale: "en" }));
    });
  });

  test("a registered device completes a cashier cash checkout", async ({ page }) => {
    await openSellAsCashier(page, REGISTERED_INSTALLATION);
    const sale = await cashCheckout(page);
    expect(sale.status(), await sale.text()).toBe(201);
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
  });

  test("an unregistered device is refused by Platform, not reported as unavailable", async ({ page }) => {
    test.skip(ENFORCEMENT !== "enabled", "Only meaningful with enforcement enabled.");
    const unregistered = randomUUID();
    await openSellAsCashier(page, unregistered);
    await expectCheckoutBlocked(page);
    const sale = await cashierPostsSaleFrom(unregistered);
    expect(sale.status, sale.body).toBe(403);
    expect(errorCodeIn(sale)).toMatch(/^application\.pos_device\.(not_authorized|registration_required)$/);
  });

  test("a revoked device is refused", async ({ page }) => {
    test.skip(ENFORCEMENT !== "enabled", "Only meaningful with enforcement enabled.");
    const revokedInstallation = randomUUID();
    await registerAndRevokeInstallation(revokedInstallation);
    await openSellAsCashier(page, revokedInstallation);
    await expectCheckoutBlocked(page);
    const sale = await cashierPostsSaleFrom(revokedInstallation);
    expect(sale.status, sale.body).toBe(403);
    expect(errorCodeIn(sale)).toBe("application.pos_device.revoked");
  });

  test("the registered device is accepted by the same server path", async () => {
    test.skip(ENFORCEMENT !== "enabled", "Only meaningful with enforcement enabled.");
    const sale = await cashierPostsSaleFrom(REGISTERED_INSTALLATION);
    // Authorized: the empty body now fails sale validation instead of the device gate.
    expect(errorCodeIn(sale) ?? "").not.toMatch(/^application\.pos_device\.|^pos\.device_authorization\./);
    expect(sale.status, sale.body).toBe(400);
  });

  test("an unregistered browser still checks out under the default Web/PWA policy", async ({ page }) => {
    test.skip(ENFORCEMENT !== "disabled", "Only meaningful with the default policy.");
    await openSellAsCashier(page, randomUUID());
    const sale = await cashCheckout(page);
    expect(sale.status(), await sale.text()).toBe(201);
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 30000 });
  });

  test("Consumer and Platform Admin sessions cannot authorize Business operations on the Business host", async () => {
    const authorizePath = `/api/v1/platform/organizations/${ORG_ID}/pos-devices/authorize`;
    for (const [username, host] of [
      [OWNER, CONSUMER_HOST],
      [ADMIN, ADMIN_HOST],
    ] as const) {
      const session = await login(username, host);

      // The session presented as Platform credential for device authorization, as the POS API forwards it.
      const authorize = await apiRequest(PLATFORM_API, "POST", authorizePath, BUSINESS_HOST, {
        headers: { Authorization: `PlatformSession ${session}`, "X-ExItS-Session-Token": session },
        body: { installationDeviceId: REGISTERED_INSTALLATION, branchId: BRANCH_ID },
      });
      expect([401, 403], `${host} session authorizing a device: ${authorize.status}`).toContain(authorize.status);

      // Smuggled as the Business cookie: Platform refuses the foreign application binding.
      const smuggled = `${BUSINESS_SESSION_COOKIE}=${session}`;
      const xsrf = await apiRequest(PLATFORM_API, "GET", "/api/v1/platform/antiforgery/token", BUSINESS_HOST, { cookie: smuggled });
      const xsrfCookie = xsrf.setCookies.map((c) => c.split(";")[0]).join("; ");
      const xsrfToken = (JSON.parse(xsrf.body || "{}") as { token?: string }).token ?? "";
      const token = await apiRequest(PLATFORM_API, "POST", "/api/v1/platform/auth/token", BUSINESS_HOST, {
        cookie: [smuggled, xsrfCookie].filter(Boolean).join("; "),
        headers: { "X-XSRF-TOKEN": xsrfToken },
        body: { grantType: "session", organizationId: ORG_ID, productCode: "pinoy-business-pos" },
      });
      expect(token.status, `${host} session minting a Business product token`).not.toBe(200);

      // Straight to the POS sale endpoint with the registered device id: never accepted.
      const sale = await apiRequest(POS_API, "POST", "/api/v1/pos/sales", BUSINESS_HOST, {
        cookie: `${BUSINESS_SESSION_COOKIE}=${session}`,
        headers: {
          "X-Pos-Organization-Id": ORG_ID,
          "X-Pos-Branch-Id": BRANCH_ID,
          "X-Pos-Installation-Device-Id": REGISTERED_INSTALLATION,
        },
        body: {},
      });
      expect(sale.status, `${host} session posting a sale`).toBeGreaterThanOrEqual(400);
      expect(sale.status).not.toBe(201);
    }
  });
});
