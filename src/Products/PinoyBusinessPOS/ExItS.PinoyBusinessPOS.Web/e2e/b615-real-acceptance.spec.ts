/**
 * Stage B6.1.5 — Real-API + Disposable PostgreSQL 18 + Active Service Worker Security & Checkout Acceptance Suite.
 *
 * Zero Playwright route mocks: all browser requests flow through
 *   Browser (verified active Workbox Service Worker `sw.js` controlling `pos.exits.localhost:2031`)
 *   -> production Vite preview (`pos.exits.localhost:2031`)
 *   -> Platform API (`:6488`) / HTTP fault-delay proxy (`:6491`) -> POS API (`:6490`)
 *   -> disposable PostgreSQL 18 (`:25571`, `exits-isolated-stack-pg`).
 *
 * Verifies all five independent acceptance findings end-to-end on real PostgreSQL 18:
 *   1. DEF-B614-01 — Scoped quotation conversion (`version: 2`), zero customer PII in `sessionStorage`,
 *      one-shot seeding, clear on cart-clear / customer-clear / sign-out / workspace-switch, and
 *      immediate disarming of terminal non-convertible quotation errors without checkout wedging.
 *   2. DEF-B614-02 — Multi-organization (`Store Alpha` <-> `Store Beta`) & multi-branch
 *      (`Main Branch` <-> `North Branch`) pre-dispatch abort and post-dispatch cart/customer/quotation
 *      isolation (zero origin leakage, zero cross-branch duplicate sales, origin hold preserved).
 *   3. DEF-B614-03 — Durable confirmation holds, passive reads never advancing `updatedAt`, explicit
 *      `Dismiss` for informational notices across reloads without weakening multi-tab/reload confirmation.
 *   4. DEF-B614-04 — Optional `ManualGCash` payment reference (`requireReference = false`) included in
 *      transaction terms and holding safely (`confirmation = "required"`) on `409` payload mismatch.
 *   5. DEF-B614-05 + M-3.1 — Same-account re-login delayed `401` isolation, M-3.1 retriable `409`
 *      `pos.concurrency_conflict` (`Retry-After: 1`) + `HTTP 200` idempotent replay, active Service
 *      Worker cache hygiene, and exact PostgreSQL 18 financial/inventory/quotation/cashier SQL audit.
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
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
const REAL_ENABLED = env("EXITS_B615_REAL_STACK") === "1";
const BASE = env("POS_WEB_E2E_BASE_URL") || "http://pos.exits.localhost:2031";
const SW_MODE: "allow" | "block" = env("EXITS_B615_SW") === "block" ? "block" : "allow";
const STATE_DIR =
  env("EXITS_ISOLATED_STACK_STATE") ||
  path.resolve(import.meta.dirname, "../../../../../.tmp-isolated-stack");
const PG_CONTAINER = env("EXITS_B615_PG_CONTAINER") || "exits-isolated-stack-pg";
const PROXY_CTRL = env("EXITS_B615_PROXY_CTRL") || "http://127.0.0.1:6491/__proxy_control";

const configured =
  REAL_ENABLED &&
  BASE.length > 0 &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  fs.existsSync(path.join(STATE_DIR, "fixtures.json"));

test.skip(
  !configured,
  "B6.1.5 real-API acceptance requires EXITS_B615_REAL_STACK=1 and disposable isolated stack fixtures.",
);

test.describe.configure({ mode: "serial" });
test.use({
  baseURL: BASE,
  serviceWorkers: SW_MODE,
  launchOptions: {
    args: ["--host-resolver-rules=MAP *.exits.localhost 127.0.0.1"],
  },
});

type B615Fixtures = {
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
  quotations: {
    convertible: { quotationId: string; quotationNumber: string };
    crossOrg: { quotationId: string; quotationNumber: string };
    cancelledMidCheckout: { quotationId: string; quotationNumber: string };
  };
  cashier1: { staffLogin: string; userId: string };
  cashier2: { staffLogin: string; userId: string };
  manager1: { staffLogin: string; userId: string };
  orgBeta: {
    organizationId: string;
    organizationName: string;
    branch1: { id: string; name: string };
    coffee: { id: string; price: number; sku: string };
  };
};

function readFixtures(): B615Fixtures {
  return JSON.parse(fs.readFileSync(path.join(STATE_DIR, "fixtures.json"), "utf8")) as B615Fixtures;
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

function dbAuditSnapshot() {
  return pgJson<{
    salesCount: number;
    movementsCount: number;
    sales: Array<{
      id: string;
      organization_id: string;
      branch_id: string;
      recorded_by: string;
      cashier_shift_id: string | null;
      source_quotation_id: string | null;
      total: number;
      payment_method: string;
      gcash_reference: string | null;
      customer_id: string | null;
    }>;
    quotations: Array<{
      id: string;
      status: string;
      converted_sale_id: string | null;
    }>;
  }>(`
    SELECT json_build_object(
      'salesCount', (SELECT count(*) FROM pos.sales),
      'movementsCount', (SELECT count(*) FROM pos.stock_movements WHERE source_type = 'Sale'),
      'sales', COALESCE((SELECT json_agg(json_build_object(
        'id', id::text,
        'organization_id', organization_id::text,
        'branch_id', branch_id::text,
        'recorded_by', recorded_by::text,
        'cashier_shift_id', cashier_shift_id::text,
        'source_quotation_id', source_quotation_id::text,
        'total', total,
        'payment_method', payment_method,
        'gcash_reference', gcash_reference,
        'customer_id', customer_id::text
      ) ORDER BY recorded_at_utc, id) FROM pos.sales), '[]'::json),
      'quotations', COALESCE((SELECT json_agg(json_build_object(
        'id', id::text,
        'status', status,
        'converted_sale_id', converted_sale_id::text
      ) ORDER BY created_at_utc) FROM pos.quotations), '[]'::json)
    );
  `);
}

function proxyControl(body?: Record<string, unknown>): Promise<{
  posts: Array<{
    saleId: string | null;
    idempotencyKey: string | null;
    payloadHash: string | null;
    branchId: string | null;
    quotationId: string | null;
    paymentMethod?: string | null;
    gCashReference?: string | null;
    customerId?: string | null;
    postAction: string;
    upstreamStatus: number;
  }>;
  lookups: Array<{ saleId: string; action: string }>;
  shifts: Array<{ action: string; orgHeader: string | null; branchHeader: string | null }>;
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

async function selectOrgAndBranchOnWorkspace(page: Page, orgDisplayName: string, branchId: string) {
  await expect(
    page
      .getByRole("heading", { name: "Choose workspace" })
      .or(page.getByTestId(`workspace-branch-${branchId}`)),
  ).toBeVisible({ timeout: 30_000 });
  const branchCard = page.getByTestId(`workspace-branch-${branchId}`);
  if (!(await branchCard.isVisible().catch(() => false))) {
    const orgBtn = page.getByRole("button", { name: new RegExp(orgDisplayName, "i") }).first();
    await expect(orgBtn).toBeVisible({ timeout: 20_000 });
    await orgBtn.click();
  }
  await expect(branchCard).toBeVisible({ timeout: 25_000 });
  await branchCard.getByRole("button", { name: "Start selling" }).click();
  await expectSellEntryVisible(page);
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 25_000 });
}

async function signInOwnerAndSelectWorkspace(page: Page, orgDisplayName: string, branchId: string) {
  const fx = readFixtures();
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
  await page.getByLabel("Email or staff login").fill(fx.ownerUsername);
  await page.getByRole("textbox", { name: "Password" }).fill(readSharedPassword());
  await page.getByTestId("sign-in-submit").click();
  await expect(
    page
      .getByTestId("offline-pin-setup-page")
      .or(page.getByRole("heading", { name: "Choose workspace" }))
      .or(page.getByTestId("sell-floor")),
  ).toBeVisible({ timeout: 30_000 });
  await completeOfflinePinSetupIfNeeded(page);
  if (!(await page.getByTestId("sell-floor").isVisible().catch(() => false))) {
    await selectOrgAndBranchOnWorkspace(page, orgDisplayName, branchId);
  }
  return sw;
}

async function switchWorkspaceTo(page: Page, orgDisplayName: string, branchId: string) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("account-menu-trigger").first()).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("account-menu-trigger").first().click();
  const switchBiz = page.getByTestId("account-switch-business");
  if (await switchBiz.isVisible().catch(() => false)) {
    await switchBiz.click();
  } else {
    await page.getByRole("menuitem", { name: /switch/i }).first().click();
  }
  await selectOrgAndBranchOnWorkspace(page, orgDisplayName, branchId);
}

async function switchToOrgManageBusiness(page: Page, orgDisplayName: string) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("account-menu-trigger").first()).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByTestId("account-switch-business").click();
  await expect(page.getByRole("heading", { name: "Choose workspace" })).toBeVisible({ timeout: 25_000 });
  const orgItem = page.getByRole("listitem").filter({ hasText: orgDisplayName }).first();
  const manageBtn = orgItem.getByRole("button", { name: "Manage business" });
  if (!(await manageBtn.isVisible().catch(() => false))) {
    await orgItem.getByRole("button", { name: new RegExp(orgDisplayName, "i") }).first().click();
  }
  await expect(manageBtn).toBeVisible({ timeout: 20_000 });
  await manageBtn.click();
  await expect(page).not.toHaveURL(/\/workspace\b/, { timeout: 25_000 });
}

async function returnFromManageBusinessToOrgWorkspace(page: Page, orgDisplayName: string, branchId: string) {
  await expect(page.getByTestId("account-menu-trigger").first()).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("account-menu-trigger").first().click();
  const switchBiz = page.getByTestId("account-switch-business");
  if (await switchBiz.isVisible().catch(() => false)) {
    await switchBiz.click();
  } else {
    await page.getByRole("menuitem", { name: /switch/i }).first().click();
  }
  await selectOrgAndBranchOnWorkspace(page, orgDisplayName, branchId);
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
  await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 25_000 });
  if (expectedAmount) {
    await expect(page.getByTestId("checkout-amount-to-pay")).toContainText(expectedAmount, {
      timeout: 15_000,
    });
    const cashInput = page.getByTestId("checkout-cash-received");
    if (await cashInput.isVisible().catch(() => false)) {
      await cashInput.fill(expectedAmount);
    }
  }
}

async function choosePaymentReal(page: Page, testId: string) {
  const toggle = page.getByTestId("checkout-payment-collapse-toggle");
  if ((await toggle.count()) > 0 && (await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  await page.getByTestId(testId).click();
}

async function readRecoveryAttemptsInBrowser(page: Page) {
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

test.describe("B6.1.5 Real-API + Disposable PostgreSQL 18 + Active Service Worker Acceptance", () => {
  test.beforeEach(async () => {
    await proxyControl({ reset: true });
  });

  test("B615-REAL-1 (DEF-B614-02): Real multi-organization & multi-branch switching aborts pre-dispatch and isolates carts post-dispatch without leakage or duplicate branch sales", async ({
    page,
  }) => {
    const fx = readFixtures();
    const before = dbAuditSnapshot();

    const sw = await signInOwnerAndSelectWorkspace(page, fx.organizationName, fx.branch1.id);
    console.log(`B615_REAL_1/sw=${JSON.stringify(sw)}`);

    // 1. Pre-dispatch multi-org switch (Store Alpha -> Store Beta while shift verify is delayed 3.5s)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await proxyControl({ reset: true, shiftAction: "delay-pass", shiftDelayMs: 3500, shiftOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).shifts.length).toBeGreaterThanOrEqual(1);

    await switchToOrgManageBusiness(page, fx.orgBeta.organizationName);
    await page.waitForTimeout(3800);

    expect((await proxyControl()).posts).toEqual([]);
    expect(dbAuditSnapshot().salesCount).toBe(before.salesCount);

    // Return to Store Alpha / Main Branch: cart MUST be empty (₱0.00 — zero leaked Rice from before switch!)
    await returnFromManageBusinessToOrgWorkspace(page, fx.organizationName, fx.branch1.id);
    const barAfterPreDispatch = await page.getByTestId("sell-cart-bar").isVisible().catch(() => false);
    if (barAfterPreDispatch) {
      await expect(page.getByTestId("sell-cart-bar")).toContainText("₱0.00");
    }

    // 2. Post-dispatch multi-org switch (Store Alpha -> Store Beta while POST /sales is delayed 3.5s)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await proxyControl({ reset: true, postAction: "delay-pass", postDelayMs: 3500, postOneShot: true });
    await page.getByTestId("checkout-confirm").click();

    await switchToOrgManageBusiness(page, fx.orgBeta.organizationName);
    await page.waitForTimeout(4000);

    // Store Beta was NOT hijacked to summary while Store Alpha's sale committed in PostgreSQL 18!
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);

    const midSnap = dbAuditSnapshot();
    expect(midSnap.salesCount - before.salesCount).toBe(1);
    const alphaSale = midSnap.sales[midSnap.sales.length - 1]!;
    expect(alphaSale.organization_id).toBe(fx.organizationId);
    expect(alphaSale.branch_id).toBe(fx.branch1.id);
    expect(alphaSale.recorded_by).toBe(fx.ownerUserId);

    // Return to Store Alpha / Main Branch: cart MUST start empty (₱0.00 — NOT lingering already-paid Rice as in 2B!)
    await returnFromManageBusinessToOrgWorkspace(page, fx.organizationName, fx.branch1.id);
    if (await page.getByTestId("sell-cart-bar").isVisible().catch(() => false)) {
      await expect(page.getByTestId("sell-cart-bar")).toContainText("₱0.00");
    }

    // Rebuilding Rice x 1 in Store Alpha / Main Branch is protected by the awaiting_decision hold!
    await addProductAndGoCheckout(page, fx.products.rice.id, "25");
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);

    // 3. Post-dispatch multi-branch switch + destination cart non-interference (Main Branch -> North Branch while POST /sales is delayed 4s)
    await clientNavigate(page, "/sell");
    await page.getByTestId("sell-cart-bar").click();
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-cart-clear").click();
    await page.getByTestId("sell-cart-clear-confirm").getByRole("button", { name: /clear cart/i }).click();
    if (await page.getByTestId("sell-cart-sheet").isVisible().catch(() => false)) {
      await page.getByTestId("sell-cart-sheet-close").click();
    }

    await addProductAndGoCheckout(page, fx.products.chips.id, "30");
    await proxyControl({ reset: true, postAction: "delay-pass", postDelayMs: 4500, postOneShot: true });
    await page.getByTestId("checkout-confirm").click();

    await switchWorkspaceTo(page, fx.organizationName, fx.branch2.id);
    // North Branch MUST start with an empty cart (₱0.00 — zero carried-over Main Branch Chips, fixing 2C!)
    if (await page.getByTestId("sell-cart-bar").isVisible().catch(() => false)) {
      await expect(page.getByTestId("sell-cart-bar")).toContainText("₱0.00");
    }
    // Build a fresh destination cart in North Branch (Rice x 2 = ₱50) BEFORE Main Branch's response lands!
    await page.getByTestId(`sell-product-${fx.products.rice.id}`).click();
    await page.getByTestId(`sell-product-${fx.products.rice.id}`).click();
    await expect(page.getByTestId("sell-cart-bar")).toContainText("₱50.00");

    await page.waitForTimeout(4800);

    // Main Branch sale committed in PostgreSQL 18, and North Branch was NOT hijacked and its ₱50.00 cart was NOT wiped!
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
    await expect(page.getByTestId("sell-cart-bar")).toContainText("₱50.00");
    const afterBranchSwitch = dbAuditSnapshot();
    expect(afterBranchSwitch.salesCount - before.salesCount).toBe(2);
    expect(afterBranchSwitch.sales[afterBranchSwitch.sales.length - 1]!.branch_id).toBe(fx.branch1.id);
  });

  test("B615-REAL-2 (DEF-B614-01): Real Quotation conversion omits PII from sessionStorage, seeds once, clears across cart/customer/sign-out, and disarms cancelled quotations without wedging", async ({
    page,
  }) => {
    const fx = readFixtures();
    const before = dbAuditSnapshot();

    await signInOwnerAndSelectWorkspace(page, fx.organizationName, fx.branch1.id);

    // 1. Convert `quotations.convertible` via real Quotation Editor UI -> verify scoped v2 storage & ZERO customer PII
    await clientNavigate(page, `/quotations/${fx.quotations.convertible.quotationId}`);
    await expect(page.getByTestId("quotation-convert")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("quotation-convert").click();
    await expect(page.getByTestId("sell-cart-sheet")).toBeVisible({ timeout: 20_000 });

    const rawPending = await page.evaluate(() =>
      window.sessionStorage.getItem("exits.pos.pending-quotation-convert.v1"),
    );
    expect(rawPending).toBeTruthy();
    expect(rawPending).not.toContain(fx.creditCustomer.displayName);
    expect(rawPending).not.toContain("Ana");
    const parsedPending = JSON.parse(rawPending!) as Record<string, unknown>;
    expect(parsedPending.version).toBe(2);
    expect(parsedPending.userId).toBe(fx.ownerUserId);
    expect(parsedPending.organizationId).toBe(fx.organizationId);
    expect(parsedPending.branchId).toBe(fx.branch1.id);
    expect(parsedPending.seeded).toBe(true);

    // One-shot seeding proof: navigate to Checkout and back to /sell -> must NOT re-seed or re-wipe cart!
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("checkout-customer-selected")).toContainText(
      fx.creditCustomer.displayName,
    );
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 15_000 });
    await page.getByTestId("sell-cart-bar").click();
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 20_000 });

    const quoteCash = page.getByTestId("checkout-cash-received");
    if (await quoteCash.isVisible().catch(() => false)) {
      await quoteCash.fill("50");
    }

    // Complete conversion with lost response (`forward-then-drop`) -> reconciled cleanly!
    await proxyControl({ reset: true, postAction: "forward-then-drop", postOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 25_000 });

    const afterConvertDb = dbAuditSnapshot();
    expect(afterConvertDb.salesCount - before.salesCount).toBe(1);
    const convertedSale = afterConvertDb.sales[afterConvertDb.sales.length - 1]!;
    const qRow = afterConvertDb.quotations.find(
      (q) => q.id === fx.quotations.convertible.quotationId,
    )!;
    expect(qRow.status).toBe("Converted");
    expect(qRow.converted_sale_id).toBe(convertedSale.id);
    expect(convertedSale.source_quotation_id).toBe(fx.quotations.convertible.quotationId);

    // 2. Convert `quotations.cancelledMidCheckout`, cancel in PostgreSQL while on Checkout -> first Confirm gets 400/409 AND disarms dead quotationId so retry succeeds!
    await clientNavigate(page, `/quotations/${fx.quotations.cancelledMidCheckout.quotationId}`);
    await expect(page.getByTestId("quotation-convert")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("quotation-convert").click();
    await expect(page.getByTestId("sell-cart-sheet")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 20_000 });
    if (await page.getByTestId("checkout-cash-received").isVisible().catch(() => false)) {
      await page.getByTestId("checkout-cash-received").fill("50");
    }

    execFileSync("docker", [
      "exec",
      PG_CONTAINER,
      "psql",
      "-U",
      "exits_isolated",
      "-d",
      "exits_pos_isolated",
      "-c",
      `UPDATE pos.quotations SET status = 'Cancelled' WHERE id = '${fx.quotations.cancelledMidCheckout.quotationId}';`,
    ]);

    await proxyControl({ reset: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(
      page.getByText(/only sent or accepted quotations can be converted to a sale/i),
    ).toBeVisible({ timeout: 15_000 });
    expect(
      await page.evaluate(() =>
        window.sessionStorage.getItem("exits.pos.pending-quotation-convert.v1"),
      ),
    ).toBeNull();

    // Immediate retry completes cleanly as normal sale (`source_quotation_id = null`, not wedged!)
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    const afterDisarmDb = dbAuditSnapshot();
    expect(afterDisarmDb.salesCount - before.salesCount).toBe(2);
    expect(afterDisarmDb.sales[afterDisarmDb.sales.length - 1]!.source_quotation_id).toBeNull();

    // 3. Seed `quotations.crossOrg`, sign out as Owner, sign in as Cashier 1 -> zero cart auto-seeding, zero PII leak, zero quotationId sent!
    await clientNavigate(page, `/quotations/${fx.quotations.crossOrg.quotationId}`);
    await expect(page.getByTestId("quotation-convert")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("quotation-convert").click();
    await expect(page.getByTestId("sell-cart-sheet")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("sell-cart-sheet-close").click();

    await page.getByTestId("account-menu-trigger").first().click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 20_000 });
    expect(
      await page.evaluate(() =>
        window.sessionStorage.getItem("exits.pos.pending-quotation-convert.v1"),
      ),
    ).toBeNull();

    await page.getByLabel("Email or staff login").fill(fx.cashier1.staffLogin);
    await page.getByRole("textbox", { name: "Password" }).fill(readCashierPassword());
    await page.getByTestId("sign-in-submit").click();
    await expect(
      page
        .getByTestId("offline-pin-setup-page")
        .or(page.getByRole("button", { name: "Start selling" }).first())
        .or(page.getByTestId("sell-floor")),
    ).toBeVisible({ timeout: 30_000 });
    await completeOfflinePinSetupIfNeeded(page);
    const cashierStart = page.getByRole("button", { name: "Start selling" }).first();
    if (await cashierStart.isVisible().catch(() => false)) await cashierStart.click();
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 25_000 });

    // Cashier 1 starts with an empty cart (NO auto-opened `sell-cart-sheet`, NO leaked customer!)
    await expect(page.getByTestId("sell-cart-sheet")).toHaveCount(0);
    await addProductAndGoCheckout(page, fx.products.chips.id, "30");
    await expect(page.getByTestId("checkout-customer-selected")).toHaveCount(0);

    await proxyControl({ reset: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    const cashierProxy = await proxyControl();
    expect(cashierProxy.posts).toHaveLength(1);
    expect(cashierProxy.posts[0]!.quotationId).toBeNull();
    const afterCashierSale = dbAuditSnapshot();
    expect(afterCashierSale.salesCount - before.salesCount).toBe(3);
    expect(afterCashierSale.sales[afterCashierSale.sales.length - 1]!.recorded_by).toBe(
      fx.cashier1.userId,
    );
  });

  test("B615-REAL-3 (DEF-B614-03 & DEF-B614-04): Recovery retention + explicit Dismiss across reloads/tabs + optional ManualGCash reference 409 payload-mismatch hold", async ({
    page,
    context,
  }) => {
    const fx = readFixtures();
    const before = dbAuditSnapshot();

    // Seed org payment-method setting `ManualGCash` -> `require_reference = false` BEFORE initial query fetch
    execFileSync("docker", [
      "exec",
      PG_CONTAINER,
      "psql",
      "-U",
      "exits_isolated",
      "-d",
      "exits_pos_isolated",
      "-c",
      `INSERT INTO pos.organization_payment_method_settings (id, organization_id, method_code, is_enabled, require_reference, branch_scope, selected_branch_ids, created_at_utc, updated_at_utc)
       VALUES (gen_random_uuid(), '${fx.organizationId}', 'ManualGCash', true, false, 'AllBranches', '{}'::uuid[], now(), now())
       ON CONFLICT (organization_id, method_code) DO UPDATE SET require_reference = false, is_enabled = true;`,
    ]);

    await signInOwnerAndSelectWorkspace(page, fx.organizationName, fx.branch1.id);

    // 1. DEF-B614-03: Create an `awaiting_decision` hold on Chips x 2 (₱60) via lost response + reload
    await addProductAndGoCheckout(page, fx.products.chips.id, "60", 2);
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
      { timeout: 20_000 },
    );
    expect(dbAuditSnapshot().salesCount - before.salesCount).toBe(1);

    // Reload -> cart is empty -> reconciliation transitions attempt to `awaiting_decision`
    await proxyControl({ reset: true });
    await page.reload({ waitUntil: "domcontentloaded" });
    await selectOrgAndBranchOnWorkspace(page, fx.organizationName, fx.branch1.id);

    // Build unrelated cart (Rice x 1 = ₱25) -> informational banner renders with Dismiss (`checkout-recovery-dismiss`)
    await addProductAndGoCheckout(page, fx.products.rice.id, "25", 1);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("checkout-recovery")).not.toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );

    const beforeDismissRows = await readRecoveryAttemptsInBrowser(page);
    expect(beforeDismissRows).toHaveLength(1);
    const originalUpdatedAt = String(beforeDismissRows[0]!.updatedAt);

    // Click Dismiss -> informational banner hides and stays hidden across reload on unrelated cart, without advancing updatedAt!
    await page.getByTestId("checkout-recovery-dismiss").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);

    const afterDismissRows = await readRecoveryAttemptsInBrowser(page);
    expect(afterDismissRows).toHaveLength(1);
    expect(String(afterDismissRows[0]!.updatedAt)).toBe(originalUpdatedAt);
    expect(Boolean(afterDismissRows[0]!.infoDismissedAt)).toBe(true);

    // Open Tab B with matching Chips x 2 (₱60) -> MUST STILL require explicit confirmation (`confirmation="required"`)!
    const tabB = await context.newPage();
    await tabB.setViewportSize({ width: 390, height: 844 });
    await tabB.goto("/workspace");
    await selectOrgAndBranchOnWorkspace(tabB, fx.organizationName, fx.branch1.id);
    await addProductAndGoCheckout(tabB, fx.products.chips.id, "60", 2);
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 20_000 },
    );
    await expect(tabB.getByTestId("checkout-confirm")).toBeDisabled();
    // Resolve hold in Tab B via Sell as a separate sale, then close Tab B
    await tabB.getByTestId("checkout-recovery-sell-separately").click();
    await expect(tabB.getByTestId("checkout-recovery")).toHaveCount(0);
    await tabB.close();

    // 2. DEF-B614-04: Optional ManualGCash reference (`requireReference = false`) included in terms & holds on 409 payload mismatch!
    // Clear Rice x 1 on Tab A and build Chips x 4 (₱120) with ManualGCash (`requireReference = false`)
    await clientNavigate(page, "/sell");
    await page.getByTestId("sell-cart-bar").click();
    await page.getByTestId("sell-cart-sheet").getByTestId("sell-cart-clear").click();
    await page.getByTestId("sell-cart-clear-confirm").getByRole("button", { name: /clear cart/i }).click();
    if (await page.getByTestId("sell-cart-sheet").isVisible().catch(() => false)) {
      await page.getByTestId("sell-cart-sheet-close").click();
    }

    await addProductAndGoCheckout(page, fx.products.chips.id, undefined, 4);
    await choosePaymentReal(page, "checkout-pay-gcash");
    await expect(page.getByTestId("checkout-gcash-panel")).toBeVisible();
    // Verify field is genuinely optional (`requireReference = false`, Confirm enabled even when blank, then enter GC-OPT-111)!
    await expect(page.getByTestId("checkout-gcash-reference")).toHaveValue("");
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-gcash-reference").fill("GC-OPT-111");

    // Attempt 1 commits on PostgreSQL 18 (`GC-OPT-111`), response drops + temporary 404 lookup reserves SaleId
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:404",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).posts.length, { timeout: 20_000 }).toBe(1);
    await expect.poll(async () => (await proxyControl()).lookups.length, { timeout: 20_000 }).toBeGreaterThanOrEqual(1);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled({ timeout: 20_000 });
    expect(dbAuditSnapshot().salesCount - before.salesCount).toBe(2);

    // Change optional reference to `GC-OPT-222` and click Confirm -> real POS API returns 409 idempotency payload mismatch!
    await proxyControl({ lookupAction: "pass", postAction: "pass" });
    await page.getByTestId("checkout-gcash-reference").fill("GC-OPT-222");
    await page.getByTestId("checkout-confirm").click();

    // MUST NOT falsely auto-finish to summary; MUST hold with `confirmation="required"`!
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 20_000 },
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);

    const gcashProxy = await proxyControl();
    expect(gcashProxy.posts).toHaveLength(2);
    expect(gcashProxy.posts[0]!.upstreamStatus).toBe(201);
    expect(gcashProxy.posts[1]!.upstreamStatus).toBe(409);
    expect(gcashProxy.posts[0]!.gCashReference).toBe("GC-OPT-111");
    expect(gcashProxy.posts[1]!.gCashReference).toBe("GC-OPT-222");
    expect(gcashProxy.posts[1]!.payloadHash).not.toBe(gcashProxy.posts[0]!.payloadHash);

    const gcashDb = dbAuditSnapshot();
    expect(gcashDb.salesCount - before.salesCount).toBe(2);
    expect(gcashDb.sales[gcashDb.sales.length - 1]!.gcash_reference).toBe("GC-OPT-111");

    // Clean up hold for next test
    await page.getByTestId("checkout-recovery-sell-separately").click();
  });

  test("B615-REAL-4 (DEF-B614-05 & M-3.1): Same-account re-login delayed 401 isolation + M-3.1 [201, 409, 200] replay + Service Worker cache hygiene + PostgreSQL 18 ledger reconciliation", async ({
    page,
  }) => {
    const fx = readFixtures();
    const before = dbAuditSnapshot();

    await page.setViewportSize({ width: 390, height: 844 });
    await seedInstallationId(page);
    await page.goto("/sign-in");
    await ensureActiveServiceWorker(page);
    await expect(page.getByLabel("Email or staff login")).toBeVisible({ timeout: 25_000 });
    await page.getByLabel("Email or staff login").fill(fx.cashier1.staffLogin);
    await page.getByRole("textbox", { name: "Password" }).fill(readCashierPassword());
    await page.getByTestId("sign-in-submit").click();
    await expect(
      page
        .getByTestId("offline-pin-setup-page")
        .or(page.getByRole("button", { name: "Start selling" }).first())
        .or(page.getByTestId("sell-floor")),
    ).toBeVisible({ timeout: 30_000 });
    await completeOfflinePinSetupIfNeeded(page);
    const startBtn = page.getByRole("button", { name: "Start selling" }).first();
    if (await startBtn.isVisible().catch(() => false)) await startBtn.click();
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 25_000 });

    // 1. Same-account re-login delayed 401 isolation
    await addProductAndGoCheckout(page, fx.products.rice.id, "75", 3);
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
      { timeout: 20_000 },
    );
    expect(dbAuditSnapshot().salesCount - before.salesCount).toBe(1);

    await proxyControl({ lookupAction: "delay-http:401", lookupDelayMs: 3500, lookupOneShot: true });
    await page.getByTestId("checkout-recovery-check").click();

    await clientNavigate(page, "/sell");
    await page.getByTestId("account-menu-trigger").first().click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 20_000 });

    await page.getByLabel("Email or staff login").fill(fx.cashier1.staffLogin);
    await page.getByRole("textbox", { name: "Password" }).fill(readCashierPassword());
    await page.getByTestId("sign-in-submit").click();
    const startBtn2 = page.getByRole("button", { name: "Start selling" }).first();
    await expect(startBtn2.or(page.getByTestId("sell-floor"))).toBeVisible({ timeout: 25_000 });
    if (await startBtn2.isVisible().catch(() => false)) await startBtn2.click();
    await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 25_000 });

    await page.waitForTimeout(3800);
    await expect(page.getByTestId("sign-in-page")).toHaveCount(0);
    await expect(page.getByTestId("sell-floor")).toBeVisible();

    // 2. M-3.1 retriable 409 pos.concurrency_conflict (Retry-After: 1) + HTTP 200 idempotent replay
    await addProductAndGoCheckout(page, fx.products.chips.id, "150", 5);
    await proxyControl({
      reset: true,
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:404",
      lookupOneShot: false,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).posts.length, { timeout: 20_000 }).toBe(1);
    await expect.poll(async () => (await proxyControl()).lookups.length, { timeout: 20_000 }).toBeGreaterThanOrEqual(1);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled({ timeout: 20_000 });
    expect(dbAuditSnapshot().salesCount - before.salesCount).toBe(2);

    await proxyControl({ lookupAction: "pass", postAction: "m31-concurrency-409", postOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByText(/concurrent checkout/i)).toBeVisible({ timeout: 15_000 });

    await proxyControl({ postAction: "pass" });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });

    const m31Proxy = await proxyControl();
    expect(m31Proxy.posts).toHaveLength(3);
    expect(m31Proxy.posts.map((p) => p.upstreamStatus)).toEqual([201, 409, 200]);
    expect(m31Proxy.posts[1]!.saleId).toBe(m31Proxy.posts[0]!.saleId);
    expect(m31Proxy.posts[2]!.saleId).toBe(m31Proxy.posts[0]!.saleId);
    expect(m31Proxy.posts[1]!.payloadHash).toBe(m31Proxy.posts[0]!.payloadHash);
    expect(m31Proxy.posts[2]!.payloadHash).toBe(m31Proxy.posts[0]!.payloadHash);

    // Exact 1 sale per real purchase across the entire suite, 1 movement per sale line, active SW clean!
    const afterAll = dbAuditSnapshot();
    expect(afterAll.salesCount - before.salesCount).toBe(2);
    expect(afterAll.movementsCount).toBe(afterAll.salesCount);

    const finalSw = await ensureActiveServiceWorker(page);
    console.log(
      `B615_REAL_4/done=${JSON.stringify({
        totalSalesInPg18: afterAll.salesCount,
        totalMovementsInPg18: afterAll.movementsCount,
        m31Statuses: m31Proxy.posts.map((p) => p.upstreamStatus),
        swControlled: finalSw.controlled,
        swCaches: finalSw.cacheNames,
        apiCachedUrls: finalSw.apiCachedUrls,
      })}`,
    );
  });
});
