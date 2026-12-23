/**
 * Stage B6.1.6 — Real-API + Disposable PostgreSQL 18 + Active Service Worker Financial Integrity Acceptance Suite.
 *
 * Zero Playwright route mocks: all browser requests flow through
 *   Browser (verified active Workbox Service Worker `sw.js` controlling `pos.exits.localhost`)
 *   -> production Vite preview -> Platform API / HTTP fault-delay proxy -> POS API
 *   -> disposable PostgreSQL 18 (`postgres:18`).
 *
 * Verifies all three B6.1.6 remediations + exact financial, inventory, credit, and cashier attribution records:
 *   1. DEF-B615-02 — Unified payment-reference contract across all 6 supported PWA checkout methods
 *      (`Cash`, `ManualGCash`, `BankTransfer`, `Check`, `ManualMaya`, `Utang`) covering required,
 *      optional non-empty, optional empty, and changed references on retry, with exact PostgreSQL 18
 *      `pos.sales`, `pos.stock_movements`, `pos.credit_entries`, `recorded_by`, and `cashier_shift_id` checks.
 *   2. DEF-B615-03 — Real C# domain `409 pos.sale.id_payload_mismatch` classified as `recorded_elsewhere`,
 *      preserving durable `awaiting_decision` recovery protection across reloads without duplicate sales.
 *   3. DEF-B615-01 — Durable scope-level overflow protection (`__scope_overflow__|<scopeKey>`) independent
 *      of individual holds across already-mounted tab submit races, unrelated-cart confirmation, reload,
 *      complete removal of all retained individual holds, and sign-out/sign-in.
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import {
  clientNavigate,
  completeOfflinePinSetupIfNeeded,
  expectSellEntryVisible,
} from "./mock-bound-session";
import { seedInstallationId } from "./mock-sell-ready";

const env = (name: string) => process.env[name]?.trim() ?? "";
const REAL_ENABLED = env("EXITS_B616_REAL_STACK") === "1";
const BASE = env("POS_WEB_E2E_BASE_URL") || "http://pos.exits.localhost:6531";
const PLATFORM_BASE = env("EXITS_B616_PLATFORM_URL") || "http://127.0.0.1:6588";
const POS_BASE = env("EXITS_B616_POS_URL") || "http://127.0.0.1:6590";
const SW_MODE: "allow" | "block" = env("EXITS_B616_SW") === "block" ? "block" : "allow";
const STATE_DIR =
  env("EXITS_ISOLATED_STACK_STATE") ||
  path.resolve(import.meta.dirname, "../../../../../.tmp-isolated-stack-b616");
const PG_CONTAINER = env("EXITS_B616_PG_CONTAINER") || "exits-b616-stack-pg";
const PROXY_CTRL = env("EXITS_B616_PROXY_CTRL") || "http://127.0.0.1:6591/__proxy_control";

const configured =
  REAL_ENABLED &&
  BASE.length > 0 &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  fs.existsSync(path.join(STATE_DIR, "fixtures.json"));

test.skip(
  !configured,
  "B6.1.6 real-API acceptance requires EXITS_B616_REAL_STACK=1 and disposable isolated stack fixtures.",
);

test.describe.configure({ mode: "serial" });
test.use({
  baseURL: BASE,
  serviceWorkers: SW_MODE,
  launchOptions: {
    args: ["--host-resolver-rules=MAP *.exits.localhost 127.0.0.1"],
  },
});

type B616Fixtures = {
  organizationId: string;
  organizationName: string;
  ownerUsername: string;
  ownerUserId: string;
  branch1: { id: string; name: string };
  branch2: { id: string; name: string };
  products: {
    rice: { id: string; price: number; sku: string };
    chips: { id: string; price: number; sku: string };
    limited: { id: string; price: number; sku: string };
  };
  creditCustomer: { customerId: string; displayName: string };
  cashier1: { staffLogin: string; userId: string };
  cashier2: { staffLogin: string; userId: string };
  manager1: { staffLogin: string; userId: string };
};

function readFixtures(): B616Fixtures {
  return JSON.parse(fs.readFileSync(path.join(STATE_DIR, "fixtures.json"), "utf8")) as B616Fixtures;
}

function readSharedPassword(): string {
  return fs.readFileSync(path.join(STATE_DIR, "shared-test-password"), "utf8").trim();
}

function readCashierPassword(): string {
  return fs.readFileSync(path.join(STATE_DIR, "cashier-password"), "utf8").trim();
}

function pgJson<T>(sql: string): T {
  const out = execFileSync(
    "docker",
    [
      "exec",
      PG_CONTAINER,
      "psql",
      "-U",
      "exits_isolated",
      "-d",
      "exits_pos_isolated",
      "-t",
      "-A",
      "-c",
      sql,
    ],
    { encoding: "utf8" },
  ).trim();
  return JSON.parse(out || "null") as T;
}

function dbLedgerSnapshot() {
  return pgJson<{
    salesCount: number;
    movementsCount: number;
    creditEntriesCount: number;
    sales: Array<{
      id: string;
      sale_number: string;
      organization_id: string;
      branch_id: string;
      recorded_by: string;
      cashier_shift_id: string | null;
      total: number;
      amount_tendered: number | null;
      change_amount: number | null;
      payment_method: string;
      gcash_reference: string | null;
      check_settlement_status: string | null;
      customer_id: string | null;
      linked_credit_entry_id: string | null;
    }>;
    creditEntries: Array<{
      id: string;
      customer_id: string;
      amount: number;
      source_sale_id: string | null;
    }>;
  }>(`
    SELECT json_build_object(
      'salesCount', (SELECT count(*) FROM pos.sales),
      'movementsCount', (SELECT count(*) FROM pos.stock_movements WHERE source_type = 'Sale'),
      'creditEntriesCount', (SELECT count(*) FROM pos.credit_entries),
      'sales', COALESCE((SELECT json_agg(json_build_object(
        'id', id::text,
        'sale_number', sale_number,
        'organization_id', organization_id::text,
        'branch_id', branch_id::text,
        'recorded_by', recorded_by::text,
        'cashier_shift_id', cashier_shift_id::text,
        'total', total,
        'amount_tendered', amount_tendered,
        'change_amount', change_amount,
        'payment_method', payment_method,
        'gcash_reference', gcash_reference,
        'check_settlement_status', check_settlement_status,
        'customer_id', customer_id::text,
        'linked_credit_entry_id', linked_credit_entry_id::text
      ) ORDER BY recorded_at_utc, id) FROM pos.sales), '[]'::json),
      'creditEntries', COALESCE((SELECT json_agg(json_build_object(
        'id', id::text,
        'customer_id', customer_id::text,
        'amount', amount,
        'source_sale_id', source_sale_id::text
      ) ORDER BY created_at_utc, id) FROM pos.credit_entries), '[]'::json)
    );
  `);
}

function proxyControl(body?: Record<string, unknown>): Promise<{
  posts: Array<{
    saleId: string | null;
    idempotencyKey: string | null;
    payloadHash: string | null;
    branchId: string | null;
    paymentMethod?: string | null;
    gCashReference?: string | null;
    customerId?: string | null;
    postAction: string;
    upstreamStatus: number;
    upstreamErrorCode?: string | null;
  }>;
  lookups: Array<{ saleId: string; action: string }>;
}> {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : undefined;
    const req = http.request(
      PROXY_CTRL,
      {
        method: body ? "POST" : "GET",
        headers: payload ? { "Content-Type": "application/json" } : {},
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (d: Buffer) => chunks.push(d));
        res.on("end", () => resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))));
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function rawHttp(
  base: string,
  method: string,
  urlPath: string,
  host: string,
  options: { body?: unknown; cookie?: string; headers?: Record<string, string> } = {},
): Promise<{ status: number; setCookies: string[]; json: Record<string, unknown> | null; text: string }> {
  const u = new URL(urlPath, base);
  const payload = options.body === undefined ? undefined : JSON.stringify(options.body);
  return new Promise((resolve, reject) => {
    const r = http.request(
      {
        method,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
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
        res.on("data", (d: Buffer) => chunks.push(d));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          let json: Record<string, unknown> | null = null;
          try {
            json = JSON.parse(text) as Record<string, unknown>;
          } catch {
            json = null;
          }
          const rawSet = res.headers["set-cookie"];
          const setCookies = Array.isArray(rawSet) ? rawSet : rawSet ? [rawSet] : [];
          resolve({ status: res.statusCode ?? 0, setCookies, json, text });
        });
      },
    );
    r.on("error", reject);
    if (payload) r.write(payload);
    r.end();
  });
}

async function getOwnerPosClient(orgId: string, branchId: string) {
  const fx = readFixtures();
  const jar = new Map<string, string>();
  const keep = (sc: string[]) => {
    for (const h of sc) {
      const [pair] = h.split(";");
      const idx = pair ? pair.indexOf("=") : -1;
      if (pair && idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
  };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
  const loginRes = await rawHttp(PLATFORM_BASE, "POST", "/api/v1/platform/auth/login", "pos.exits.localhost", {
    body: { usernameOrEmail: fx.ownerUsername, password: readSharedPassword() },
  });
  expect(loginRes.status).toBe(200);
  keep(loginRes.setCookies);
  const csrfRes = await rawHttp(PLATFORM_BASE, "GET", "/api/v1/platform/antiforgery/token", "pos.exits.localhost", {
    cookie: cookie(),
  });
  keep(csrfRes.setCookies);
  const xsrf = String(csrfRes.json?.token ?? "");
  await rawHttp(PLATFORM_BASE, "PUT", "/api/v1/platform/auth/organization-context", "pos.exits.localhost", {
    body: { organizationId: orgId },
    cookie: cookie(),
    headers: { "X-XSRF-TOKEN": xsrf },
  });
  const tokenRes = await rawHttp(PLATFORM_BASE, "POST", "/api/v1/platform/auth/token", "pos.exits.localhost", {
    body: { grantType: "session", organizationId: orgId, productCode: "pinoy-business-pos" },
    cookie: cookie(),
    headers: { "X-XSRF-TOKEN": xsrf },
  });
  expect(tokenRes.status).toBe(200);
  const bearer = String(tokenRes.json?.accessToken ?? "");
  return (method: string, urlPath: string, body?: unknown, extraHeaders: Record<string, string> = {}) =>
    rawHttp(POS_BASE, method, urlPath, "pos.exits.localhost", {
      body,
      cookie: cookie(),
      headers: {
        Authorization: `Bearer ${bearer}`,
        "X-Pos-Organization-Id": orgId,
        "X-Pos-Branch-Id": branchId,
        ...extraHeaders,
      },
    });
}

async function enableStorePaymentManagementForOrg(orgId: string) {
  const seedRes = await rawHttp(
    PLATFORM_BASE,
    "GET",
    "/api/v1/platform/local-validation/seed-identities",
    "pos.exits.localhost",
  );
  expect(seedRes.status).toBe(200);
  const seedList = (seedRes.json as unknown as Array<{ username: string }>) ?? [];
  const adminUser =
    seedList.find((u) => u.username === "olivia.mendoza")?.username ?? "olivia.mendoza";

  const jar = new Map<string, string>();
  const keep = (sc: string[]) => {
    for (const h of sc) {
      const [pair] = h.split(";");
      const idx = pair ? pair.indexOf("=") : -1;
      if (pair && idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
  };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
  const loginRes = await rawHttp(
    PLATFORM_BASE,
    "POST",
    "/api/v1/platform/auth/login",
    "admin.exits.localhost",
    {
      body: { usernameOrEmail: adminUser, password: readSharedPassword() },
    },
  );
  expect(loginRes.status).toBe(200);
  keep(loginRes.setCookies);
  const csrfRes = await rawHttp(
    PLATFORM_BASE,
    "GET",
    "/api/v1/platform/antiforgery/token",
    "admin.exits.localhost",
    { cookie: cookie() },
  );
  keep(csrfRes.setCookies);
  const xsrf = String(csrfRes.json?.token ?? "");

  const overrideRes = await rawHttp(
    PLATFORM_BASE,
    "POST",
    `/api/v1/platform/organizations/${orgId}/products/pinoy-business-pos/feature-overrides`,
    "admin.exits.localhost",
    {
      body: {
        featureCode: "store-payment-management",
        enabled: true,
        reason: "B6.1.6 configurable payment method verification",
      },
      cookie: cookie(),
      headers: { "X-XSRF-TOKEN": xsrf },
    },
  );
  expect([200, 201, 409]).toContain(overrideRes.status);

  const reconcileRes = await rawHttp(
    PLATFORM_BASE,
    "POST",
    `/api/v1/platform/organizations/${orgId}/products/pinoy-business-pos/entitlements/reconcile`,
    "admin.exits.localhost",
    {
      body: { reason: "B6.1.6 reconcile store-payment-management" },
      cookie: cookie(),
      headers: { "X-XSRF-TOKEN": xsrf },
    },
  );
  expect([200, 201]).toContain(reconcileRes.status);
}

async function configurePaymentMethodSetting(
  posClient: Awaited<ReturnType<typeof getOwnerPosClient>>,
  methodCode: "BankTransfer" | "Check" | "ManualMaya",
  requireReference: boolean,
) {
  const res = await posClient("PUT", `/api/v1/pos/payment-methods/${methodCode}`, {
    methodCode,
    isEnabled: true,
    displayName: null,
    requireReference,
    branchScope: "AllBranches",
    selectedBranchIds: [],
    instructions: null,
    accountHint: null,
  });
  expect(res.status).toBe(200);
}

async function ensureActiveServiceWorker(page: Page) {
  const initial = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    return navigator.serviceWorker.controller !== null;
  });
  if (!initial) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect
      .poll(
        () =>
          page.evaluate(async () => {
            await navigator.serviceWorker.ready;
            return navigator.serviceWorker.controller !== null;
          }),
        { timeout: 20_000 },
      )
      .toBe(true);
  }
  const info = await page.evaluate(async () => {
    const cacheNames = await caches.keys();
    const cachedUrls: string[] = [];
    for (const name of cacheNames) {
      const c = await caches.open(name);
      const reqs = await c.keys();
      for (const r of reqs) cachedUrls.push(r.url);
    }
    return {
      controlled: navigator.serviceWorker.controller !== null,
      scriptURL: navigator.serviceWorker.controller?.scriptURL ?? null,
      cacheNames,
      apiCachedUrls: cachedUrls.filter(
        (u) => u.includes("/api/") || u.includes("/pos-api/") || u.includes("/platform-api/"),
      ),
    };
  });
  expect(info.controlled).toBe(true);
  expect(info.scriptURL).toBe(`${BASE}/sw.js`);
  expect(info.cacheNames.some((c) => c.startsWith("exits-pos-"))).toBe(true);
  expect(info.apiCachedUrls).toEqual([]);
  return info;
}

async function reloadAndRebindSellFloor(page: Page, orgDisplayName: string, branchId: string) {
  await page.reload({ waitUntil: "domcontentloaded" });
  await ensureActiveServiceWorker(page);
  await selectOrgAndBranchOnWorkspace(page, orgDisplayName, branchId);
}

async function selectOrgAndBranchOnWorkspace(page: Page, orgDisplayName: string, branchId: string) {
  const branchCard = page.getByTestId(`workspace-branch-${branchId}`);
  const orgBtn = page.getByRole("button", { name: new RegExp(orgDisplayName, "i") }).first();
  const sellFloor = page.getByTestId("sell-floor");
  await expect(branchCard.or(orgBtn).or(sellFloor).first()).toBeVisible({ timeout: 30_000 });
  if (await sellFloor.isVisible().catch(() => false)) {
    return;
  }
  if (!(await branchCard.isVisible().catch(() => false))) {
    await expect(orgBtn).toBeVisible({ timeout: 20_000 });
    await orgBtn.click();
  }
  await expect(branchCard).toBeVisible({ timeout: 25_000 });
  await branchCard.getByRole("button", { name: "Start selling" }).click();
  await expectSellEntryVisible(page);
  await expect(sellFloor).toBeVisible({ timeout: 25_000 });
}

async function signInUserAndBindBranch(
  page: Page,
  login: string,
  password: string,
  orgDisplayName: string,
  branchId: string,
) {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedInstallationId(page);
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "exits.pos-client.ui-preferences.v1",
      JSON.stringify({ theme: "light", locale: "en" }),
    );
  });
  await page.goto("/sign-in");
  const sw = await ensureActiveServiceWorker(page);
  await expect(page.getByLabel("Email or staff login")).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("Email or staff login").fill(login);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByTestId("sign-in-submit").click();
  await expect(
    page
      .getByTestId("offline-pin-setup-page")
      .or(page.getByRole("heading", { name: "Choose workspace" }))
      .or(page.getByTestId("sell-floor"))
      .first(),
  ).toBeVisible({ timeout: 30_000 });
  await completeOfflinePinSetupIfNeeded(page);
  if (!(await page.getByTestId("sell-floor").isVisible().catch(() => false))) {
    await selectOrgAndBranchOnWorkspace(page, orgDisplayName, branchId);
  }
  return sw;
}

async function addProductAndGoCheckout(
  page: Page,
  productId: string,
  expectedAmount?: string,
  qty = 1,
) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 20_000 });
  if (await page.getByTestId("sell-cart-sheet").isVisible().catch(() => false)) {
    await page.getByTestId("sell-cart-sheet-close").click();
    await expect(page.getByTestId("sell-cart-sheet")).toHaveCount(0);
  }
  const tile = page.getByTestId(`sell-product-${productId}`);
  await expect(tile).toBeVisible({ timeout: 20_000 });
  for (let i = 0; i < qty; i += 1) {
    await tile.click();
  }
  await page.getByTestId("sell-cart-bar").click();
  await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
  const sellPay = page.getByTestId("sell-cart-sheet").getByTestId("sell-pay");
  await expect(sellPay).toBeEnabled();
  await sellPay.evaluate((el: HTMLButtonElement) => el.click());
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 25_000 });
  if (expectedAmount) {
    await expect(page.getByTestId("checkout-amount-to-pay")).toContainText(expectedAmount, {
      timeout: 15_000,
    });
  }
}

async function choosePaymentReal(page: Page, testId: string) {
  const toggle = page.getByTestId("checkout-payment-collapse-toggle");
  if ((await toggle.count()) > 0 && (await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  await expect(page.getByTestId(testId)).toBeVisible({ timeout: 15_000 });
  await page.getByTestId(testId).click();
}

async function readRecoveryStoreRows(page: Page) {
  return page.evaluate(async () => {
    const listed = await indexedDB.databases();
    if (!listed.some((info) => info.name === "exits-pos-checkout-recovery")) {
      return [];
    }
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("exits-pos-checkout-recovery");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!db.objectStoreNames.contains("attempts")) {
      db.close();
      return [];
    }
    const rows = await new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
      const request = db.transaction("attempts").objectStore("attempts").getAll();
      request.onsuccess = () => resolve(request.result as Array<Record<string, unknown>>);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return rows;
  });
}

test.describe("B6.1.6 Real-API + PostgreSQL 18 + Active Service Worker Financial Integrity Acceptance", () => {
  test.setTimeout(120_000);

  test.beforeEach(async () => {
    await proxyControl({ reset: true });
  });

  test("B616-REAL-1 (DEF-B615-02): All 6 supported PWA payment methods serialize, persist, reconcile and attribute sales accurately across required, optional, empty and changed references", async ({
    page,
  }) => {
    const fx = readFixtures();
    await enableStorePaymentManagementForOrg(fx.organizationId);
    const ownerPos = await getOwnerPosClient(fx.organizationId, fx.branch1.id);
    // ManualGCash is BuiltIn (enabled with requireReference=true by default); configure the 3 Configurable methods:
    await configurePaymentMethodSetting(ownerPos, "BankTransfer", true);
    await configurePaymentMethodSetting(ownerPos, "Check", true);
    await configurePaymentMethodSetting(ownerPos, "ManualMaya", false);

    const sw = await signInUserAndBindBranch(
      page,
      fx.manager1.staffLogin,
      readCashierPassword(),
      fx.organizationName,
      fx.branch1.id,
    );
    expect(sw.controlled).toBe(true);

    const before = dbLedgerSnapshot();

    // 1. Cash
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-cash");
    await page.getByTestId("checkout-cash-received").fill("30");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 2. ManualGCash (required reference)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-gcash");
    await page.getByTestId("checkout-gcash-reference").fill("GC-B616-REQ-101");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 3. BankTransfer (required reference — previously failed in B6.1.5!)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-bank-transfer");
    await page.getByTestId("checkout-gcash-reference").fill("  BT-B616-REQ-202  ");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 4. Check (required reference — previously failed in B6.1.5!)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-check");
    await page.getByTestId("checkout-gcash-reference").fill("CHK-B616-REQ-303");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 5. ManualMaya (optional non-empty reference — previously failed in B6.1.5!)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-maya");
    await page.getByTestId("checkout-gcash-reference").fill("MAYA-B616-OPT-404");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 6. ManualMaya (optional empty reference)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-maya");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 7. Utang (receivable credit with customer Ana CreditAudit, no gCashReference)
    await addProductAndGoCheckout(page, fx.products.chips.id, "30");
    await choosePaymentReal(page, "checkout-pay-utang");
    const custRow = page.getByTestId(`checkout-customer-${fx.creditCustomer.customerId}`);
    await expect(custRow).toBeVisible({ timeout: 20_000 });
    await custRow.click();
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled({ timeout: 15_000 });
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // 8. Toggle BankTransfer to optional (requireReference = false) and verify BOTH empty and changed-reference retry!
    await configurePaymentMethodSetting(ownerPos, "BankTransfer", false);
    await reloadAndRebindSellFloor(page, fx.organizationName, fx.branch1.id);

    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-bank-transfer");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });

    // Changed reference on retry: POST #1 ("BT-RETRY-FIRST") commits while response is dropped & lookup is 503;
    // cashier changes reference to "BT-RETRY-SECOND" -> real 409 conflict_payload_mismatch -> holds with confirmation=required!
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
      lookupOneShot: false,
    });
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await choosePaymentReal(page, "checkout-pay-bank-transfer");
    await page.getByTestId("checkout-gcash-reference").fill("BT-RETRY-FIRST");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toBeVisible({ timeout: 15_000 });

    await page.getByTestId("checkout-gcash-reference").fill("BT-RETRY-SECOND");
    await proxyControl({ lookupAction: "pass" });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();

    // Clean up this single matched hold by explicitly dismissing/resolving on Rice x 1 separate confirmation?
    // Wait: check PostgreSQL 18 ledger FIRST before touching anything!
    const after = dbLedgerSnapshot();
    const newSales = after.sales.slice(before.sales.length);
    expect(newSales).toHaveLength(9);
    for (const s of newSales) {
      expect(s.organization_id).toBe(fx.organizationId);
      expect(s.branch_id).toBe(fx.branch1.id);
      expect(s.recorded_by).toBe(fx.manager1.userId);
      expect(s.cashier_shift_id).toBeTruthy();
    }
    expect(
      newSales.map((s) => ({
        method: s.payment_method,
        ref: s.gcash_reference,
        checkStatus: s.check_settlement_status,
        customerId: s.customer_id,
      })),
    ).toEqual([
      { method: "Cash", ref: null, checkStatus: null, customerId: null },
      { method: "ManualGCash", ref: "GC-B616-REQ-101", checkStatus: null, customerId: null },
      { method: "BankTransfer", ref: "BT-B616-REQ-202", checkStatus: null, customerId: null },
      { method: "Check", ref: "CHK-B616-REQ-303", checkStatus: "Pending", customerId: null },
      { method: "ManualMaya", ref: "MAYA-B616-OPT-404", checkStatus: null, customerId: null },
      { method: "ManualMaya", ref: null, checkStatus: null, customerId: null },
      { method: "Utang", ref: null, checkStatus: null, customerId: fx.creditCustomer.customerId },
      { method: "BankTransfer", ref: null, checkStatus: null, customerId: null },
      { method: "BankTransfer", ref: "BT-RETRY-FIRST", checkStatus: null, customerId: null },
    ]);
    expect(after.movementsCount - before.movementsCount).toBe(9);
    expect(after.creditEntriesCount - before.creditEntriesCount).toBe(1);
    const utangSale = newSales[6]!;
    const newCredit = after.creditEntries[after.creditEntries.length - 1]!;
    expect(newCredit.source_sale_id).toBe(utangSale.id);
    expect(utangSale.linked_credit_entry_id).toBe(newCredit.id);
    expect(Number(newCredit.amount)).toBe(30);
  });

  test("B616-REAL-2 (DEF-B615-03): Real C# domain 409 pos.sale.id_payload_mismatch preserves awaiting_decision recovery hold across reload and blocks duplicate sales", async ({
    page,
  }) => {
    const fx = readFixtures();
    await signInUserAndBindBranch(
      page,
      fx.cashier1.staffLogin,
      readCashierPassword(),
      fx.organizationName,
      fx.branch1.id,
    );

    // Part A: Fresh Idempotency-Key exact-payload replay -> HTTP 200 OK, finishes cleanly, 1 DB sale
    const beforeReplay = dbLedgerSnapshot();
    await addProductAndGoCheckout(page, fx.products.rice.id, "50", 2);
    await choosePaymentReal(page, "checkout-pay-cash");
    await page.getByTestId("checkout-cash-received").fill("50");
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:404",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).posts.length, { timeout: 20_000 }).toBe(1);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled({ timeout: 20_000 });
    expect(dbLedgerSnapshot().salesCount - beforeReplay.salesCount).toBe(1);

    await proxyControl({ lookupAction: "pass", postAction: "pass", rewriteFreshIdempotencyKey: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });
    const replayProxy = await proxyControl();
    expect(replayProxy.posts).toHaveLength(2);
    expect(replayProxy.posts[0]!.upstreamStatus).toBe(201);
    expect(replayProxy.posts[1]!.upstreamStatus).toBe(200);
    expect(dbLedgerSnapshot().salesCount - beforeReplay.salesCount).toBe(1);

    // Part B: Fresh Idempotency-Key payload mismatch on same SaleId -> real C# 409 pos.sale.id_payload_mismatch
    // classified as recorded_elsewhere -> enters awaiting_decision hold (confirmation="required")!
    const beforeMismatch = dbLedgerSnapshot();
    await addProductAndGoCheckout(page, fx.products.chips.id, "30", 1);
    await choosePaymentReal(page, "checkout-pay-gcash");
    await page.getByTestId("checkout-gcash-reference").fill("GC-M311-ORIG");
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:404",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).posts.length, { timeout: 20_000 }).toBe(1);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled({ timeout: 20_000 });

    await proxyControl({ lookupAction: "pass", postAction: "pass", rewriteFreshIdempotencyKey: true });
    await page.getByTestId("checkout-gcash-reference").fill("GC-M311-CHANGED");
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();

    const proxyState = await proxyControl({ rewriteFreshIdempotencyKey: false });
    expect(proxyState.posts).toHaveLength(2);
    expect(proxyState.posts[1]!.upstreamStatus).toBe(409);
    expect(proxyState.posts[1]!.upstreamErrorCode).toBe("pos.sale.id_payload_mismatch");

    const rows = await readRecoveryStoreRows(page);
    expect(rows.some((r) => r.state === "awaiting_decision")).toBe(true);

    // Reloading and rebuilding Chips x 1 still enforces confirmation="required" — exact 1 sale in PostgreSQL 18!
    await reloadAndRebindSellFloor(page, fx.organizationName, fx.branch1.id);
    await addProductAndGoCheckout(page, fx.products.chips.id, "30");
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();

    const after = dbLedgerSnapshot();
    expect(after.salesCount - beforeMismatch.salesCount).toBe(1);
    expect(after.sales[after.sales.length - 1]!.recorded_by).toBe(fx.cashier1.userId);
  });

  test("B616-REAL-3 (DEF-B615-01): Durable scope-level overflow protects across already-mounted tab races, unrelated-cart confirmation, reload, removal of all retained holds, and sign-out/sign-in", async ({
    context,
    page,
  }) => {
    const fx = readFixtures();
    const ownerPos = await getOwnerPosClient(fx.organizationId, fx.branch1.id);

    // Ensure dedicated unrelated product B616-WATER (₱20, 50 stock) exists for B616-REAL-3
    const existingWaterRes = await ownerPos(
      "GET",
      "/api/v1/pos/catalog/products?search=B616-WATER&pageSize=20",
    );
    expect(existingWaterRes.status).toBe(200);
    const existingWater = (
      (existingWaterRes.json?.items as Array<{ productId: string; sku: string }> | undefined) ?? []
    ).find((x) => x.sku === "B616-WATER");
    let waterId = existingWater?.productId ?? "";
    if (!waterId) {
      const createdWater = await ownerPos("POST", "/api/v1/pos/catalog/products", {
        name: "B616 Water",
        unitOfMeasure: "Piece",
        sellingPrice: 20,
        sku: "B616-WATER",
      });
      expect(createdWater.status).toBe(201);
      waterId = String(createdWater.json?.productId ?? "");
      await ownerPos("POST", `/api/v1/pos/inventory/${waterId}/enable`, {
        openingQuantity: 50,
        unitCost: 8,
      });
      const availRes = await ownerPos(
        "PUT",
        `/api/v1/pos/catalog/products/${waterId}/branches/${fx.branch1.id}/availability`,
        { isOffered: true },
      );
      expect(availRes.status).toBe(200);
    }

    // Sign in Owner on Tab A (`page`) and open already-mounted Tab B BEFORE overflow occurs!
    await signInUserAndBindBranch(
      page,
      fx.ownerUsername,
      readSharedPassword(),
      fx.organizationName,
      fx.branch1.id,
    );

    const tabB = await context.newPage();
    await tabB.setViewportSize({ width: 390, height: 844 });
    await seedInstallationId(tabB);
    await tabB.goto("/sell");
    await selectOrgAndBranchOnWorkspace(tabB, fx.organizationName, fx.branch1.id);
    await addProductAndGoCheckout(tabB, fx.products.chips.id, "60", 2);
    await choosePaymentReal(tabB, "checkout-pay-cash");
    await tabB.getByTestId("checkout-cash-received").fill("60");
    await expect(tabB.getByTestId("checkout-confirm")).toBeEnabled();

    // Seed 22 real recorded sales on PostgreSQL 18 (S1..S2 = Chips x 2 evicted, S3..S22 = Rice x 1 retained)
    await ownerPos("PUT", "/api/v1/pos/operational-branch", { branchId: fx.branch1.id });
    const shiftRes = await ownerPos("GET", "/api/v1/pos/cashier-shifts/current");
    expect(shiftRes.status).toBe(200);
    const ownerShiftId = String(shiftRes.json?.shiftId ?? "");
    expect(ownerShiftId).toBeTruthy();

    const seededSales: Array<{ saleId: string; amount: number; createdAt: string }> = [];
    const baseMs = Date.parse("2026-12-23T09:10:00.000Z");
    for (let i = 1; i <= 22; i += 1) {
      const saleId = `76160000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      const isEvictedChips = i <= 2;
      const productId = isEvictedChips ? fx.products.chips.id : fx.products.rice.id;
      const qty = isEvictedChips ? 2 : 1;
      const amount = isEvictedChips ? 60 : 25;
      const body = {
        saleId,
        shiftId: ownerShiftId,
        paymentMethod: "Cash",
        amountTendered: amount,
        lines: [{ productId, quantity: qty }],
      };
      const payloadHash = crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");
      const saleRes = await ownerPos("POST", "/api/v1/pos/sales", body, {
        "Idempotency-Key": saleId.replace(/-/g, ""),
        "X-Pos-Payload-Hash": payloadHash,
      });
      expect([200, 201]).toContain(saleRes.status);
      seededSales.push({
        saleId,
        amount,
        createdAt: new Date(baseMs + i * 1_000).toISOString(),
      });
    }

    // Write 20 retained awaiting_decision holds + durable scope_overflow record (simulating eviction of S1 & S2)
    // via IndexedDB in Tab A using the exact v1 schema!
    const scopeKey = `${fx.ownerUserId}|${fx.organizationId}|${fx.branch1.id}`;
    await page.evaluate(
      async ({
        scopeKeyArg,
        userIdArg,
        orgIdArg,
        branchIdArg,
        shiftIdArg,
        retainedArg,
        lastEvictedIdArg,
      }) => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const req = indexedDB.open("exits-pos-checkout-recovery", 1);
          req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains("attempts")) {
              const s = req.result.createObjectStore("attempts", { keyPath: "saleId" });
              s.createIndex("byScope", "scopeKey");
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction("attempts", "readwrite");
          const store = tx.objectStore("attempts");
          for (const item of retainedArg) {
            store.put({
              recordVersion: 1,
              saleId: item.saleId,
              scopeKey: scopeKeyArg,
              userId: userIdArg,
              organizationId: orgIdArg,
              branchId: branchIdArg,
              shiftId: shiftIdArg,
              amountToPay: item.amount,
              lineCount: 1,
              paymentMethod: "Cash",
              cartFingerprint: `fp-${item.saleId}`,
              submittedFingerprint: `fp-${item.saleId}`,
              state: "awaiting_decision",
              createdAt: item.createdAt,
              updatedAt: item.createdAt,
              lastCheckedAt: item.createdAt,
              leaseOwner: null,
              leaseExpiresAt: null,
              revision: 2,
              holdOverflowed: true,
            });
          }
          store.put({
            recordVersion: 1,
            saleId: `__scope_overflow__|${scopeKeyArg}`,
            scopeKey: scopeKeyArg,
            userId: userIdArg,
            organizationId: orgIdArg,
            branchId: branchIdArg,
            recordKind: "scope_overflow",
            overflowedAt: retainedArg[retainedArg.length - 1]!.createdAt,
            updatedAt: retainedArg[retainedArg.length - 1]!.createdAt,
            evictedCount: 2,
            lastEvictedSaleId: lastEvictedIdArg,
            revision: 2,
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        db.close();
      },
      {
        scopeKeyArg: scopeKey,
        userIdArg: fx.ownerUserId,
        orgIdArg: fx.organizationId,
        branchIdArg: fx.branch1.id,
        shiftIdArg: ownerShiftId,
        retainedArg: seededSales.slice(2),
        lastEvictedIdArg: seededSales[1]!.saleId,
      },
    );

    await proxyControl({ reset: true });
    const ledgerBeforeRace = dbLedgerSnapshot();

    // 1. Already-mounted Tab B clicks Confirm sale -> MUST be blocked atomically inside runExclusive with ZERO POST /sales!
    await tabB.getByTestId("checkout-confirm").click();
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(tabB.getByTestId("checkout-confirm")).toBeDisabled();
    expect((await proxyControl()).posts).toHaveLength(0);
    expect(dbLedgerSnapshot().salesCount).toBe(ledgerBeforeRace.salesCount);
    await tabB.close();

    // 2. Tab A checks out an unrelated cart (B616 Water x 1 = ₱20) -> held until explicit confirmation,
    // then completes ONLY B616 Water x 1 while preserving ALL 20 retained Rice x 3 holds AND __scope_overflow__!
    await addProductAndGoCheckout(page, waterId, "20", 1);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 20_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();

    await page.getByTestId("checkout-recovery-sell-separately").click();
    await choosePaymentReal(page, "checkout-pay-cash");
    await page.getByTestId("checkout-cash-received").fill("20");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page).toHaveURL(/\/sell\/sales\/[0-9a-f-]+\/summary$/i, { timeout: 25_000 });
    expect(dbLedgerSnapshot().salesCount).toBe(ledgerBeforeRace.salesCount + 1);

    const rowsAfterLimited = await readRecoveryStoreRows(page);
    const retainedAfterLimited = rowsAfterLimited.filter(
      (r) => r.scopeKey === scopeKey && r.state === "awaiting_decision",
    );
    const overflowAfterLimited = rowsAfterLimited.find(
      (r) => r.saleId === `__scope_overflow__|${scopeKey}`,
    );
    expect(retainedAfterLimited).toHaveLength(20);
    expect(overflowAfterLimited).toBeDefined();

    // 3. Reloading and ringing up evicted S1 (Chips x 2) STILL holds!
    await reloadAndRebindSellFloor(page, fx.organizationName, fx.branch1.id);
    await addProductAndGoCheckout(page, fx.products.chips.id, "60", 2);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 20_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();

    // 4. Even if ALL 20 retained holds are later completed by owning tabs (0 awaiting_decision rows left),
    // durable __scope_overflow__ STILL protects across sign-out and sign-in!
    await page.evaluate(async (scopeKeyArg) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open("exits-pos-checkout-recovery", 1);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("attempts", "readwrite");
        const store = tx.objectStore("attempts");
        const allReq = store.getAll();
        allReq.onsuccess = () => {
          for (const row of allReq.result as Array<Record<string, unknown>>) {
            if (row.scopeKey === scopeKeyArg && row.state === "awaiting_decision") {
              store.delete(String(row.saleId));
            }
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    }, scopeKey);

    await clientNavigate(page, "/sell");
    await page.getByTestId("account-menu-trigger").first().click();
    await page.getByRole("menuitem", { name: /sign out/i }).click();
    await expect(page.getByTestId("sign-in-submit")).toBeVisible({ timeout: 20_000 });

    await signInUserAndBindBranch(
      page,
      fx.ownerUsername,
      readSharedPassword(),
      fx.organizationName,
      fx.branch1.id,
    );
    await addProductAndGoCheckout(page, fx.products.chips.id, "60", 2);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 20_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    expect(dbLedgerSnapshot().salesCount).toBe(ledgerBeforeRace.salesCount + 1);

    const finalSw = await ensureActiveServiceWorker(page);
    expect(finalSw.controlled).toBe(true);
    expect(finalSw.apiCachedUrls).toEqual([]);
  });
});
