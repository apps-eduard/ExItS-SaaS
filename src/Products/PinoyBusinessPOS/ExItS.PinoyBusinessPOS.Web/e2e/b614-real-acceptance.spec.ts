/**
 * Stage B6.1.4 — Real-API + Disposable PostgreSQL 18 Financial Acceptance Suite.
 *
 * Zero Playwright route mocks: all browser requests flow through
 *   Browser (SW blocked for Evidence Class 3, or active Workbox SW for Evidence Class 4)
 *   -> production Vite preview (pos.exits.localhost:2031)
 *   -> Platform API (:6488) / TCP+HTTP fault-delay proxy (:6491) -> POS API (:6490)
 *   -> disposable PostgreSQL 18 (:25571, exits-isolated-stack-pg).
 *
 * Never targets Local Validation (5177 / 8091 / 15533 / 15534) or protected ports (2030 / 5178).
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
const REAL_ENABLED = env("EXITS_B614_REAL_STACK") === "1";
const BASE = env("POS_WEB_E2E_BASE_URL") || "http://pos.exits.localhost:2031";
const SW_MODE: "allow" | "block" = env("EXITS_B614_SW") === "allow" ? "allow" : "block";
const STATE_DIR =
  env("EXITS_ISOLATED_STACK_STATE") ||
  path.resolve(import.meta.dirname, "../../../../../.tmp-isolated-stack");
const PG_CONTAINER = env("EXITS_B614_PG_CONTAINER") || "exits-isolated-stack-pg";
const PROXY_CTRL = env("EXITS_B614_PROXY_CTRL") || "http://127.0.0.1:6491/__proxy_control";

const configured =
  REAL_ENABLED &&
  BASE.length > 0 &&
  !/:(5177|5178|2030)\b/.test(BASE) &&
  fs.existsSync(path.join(STATE_DIR, "fixtures.json"));

test.skip(
  !configured,
  "B6.1.4 real-API acceptance requires EXITS_B614_REAL_STACK=1 and disposable isolated stack fixtures.",
);

test.describe.configure({ mode: "serial" });
test.use({
  baseURL: BASE,
  serviceWorkers: SW_MODE,
  launchOptions: {
    args: ["--host-resolver-rules=MAP *.exits.localhost 127.0.0.1"],
  },
});

type RealFixtures = {
  organizationId: string;
  ownerUsername: string;
  ownerUserId: string;
  branch1: { id: string; name: string };
  branch2: { id: string; name: string };
  products: {
    rice: { id: string; price: number };
    chips: { id: string; price: number };
    limited: { id: string; price: number };
  };
  creditCustomer: { customerId: string; displayName: string };
  cashier1: { staffLogin: string; userId: string };
  cashier2: { staffLogin: string; userId: string };
  manager1: { staffLogin: string; userId: string };
};

function readFixtures(): RealFixtures {
  return JSON.parse(fs.readFileSync(path.join(STATE_DIR, "fixtures.json"), "utf8")) as RealFixtures;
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

function setLimitedStock(qty: number) {
  const fx = readFixtures();
  execFileSync("docker", [
    "exec",
    PG_CONTAINER,
    "psql",
    "-U",
    "exits_isolated",
    "-d",
    "exits_pos_isolated",
    "-c",
    `UPDATE pos.inventory_accounts SET on_hand_quantity = ${qty} WHERE product_id = '${fx.products.limited.id}'; UPDATE pos.inventory_branch_balances SET on_hand_quantity = ${qty} WHERE product_id = '${fx.products.limited.id}';`,
  ]);
}

function dbSnapshot() {
  return pgJson<{
    salesCount: number;
    creditCount: number;
    sales: Array<{
      id: string;
      total: number;
      amount_tendered: number | null;
      payment_method: string;
      gcash_reference: string | null;
      customer_id: string | null;
      linked_credit_entry_id: string | null;
      branch_id: string;
      recorded_by: string;
    }>;
    movements: Array<{
      source_id: string;
      product_id: string;
      quantity_effect: number;
      branch_id: string;
    }>;
    balances: Array<{ branch_id: string; product_id: string; on_hand_quantity: number }>;
  }>(`
    SELECT json_build_object(
      'salesCount', (SELECT count(*) FROM pos.sales),
      'creditCount', (SELECT count(*) FROM pos.credit_entries),
      'sales', COALESCE((SELECT json_agg(json_build_object(
        'id', id::text,
        'total', total,
        'amount_tendered', amount_tendered,
        'payment_method', payment_method,
        'gcash_reference', gcash_reference,
        'customer_id', customer_id::text,
        'linked_credit_entry_id', linked_credit_entry_id::text,
        'branch_id', branch_id::text,
        'recorded_by', recorded_by::text
      ) ORDER BY recorded_at_utc) FROM pos.sales), '[]'::json),
      'movements', COALESCE((SELECT json_agg(json_build_object(
        'source_id', source_id::text,
        'product_id', product_id::text,
        'quantity_effect', quantity_effect,
        'branch_id', branch_id::text
      ) ORDER BY recorded_at_utc) FROM pos.stock_movements WHERE source_type = 'Sale'), '[]'::json),
      'balances', COALESCE((SELECT json_agg(json_build_object(
        'branch_id', branch_id::text,
        'product_id', product_id::text,
        'on_hand_quantity', on_hand_quantity
      )) FROM pos.inventory_branch_balances), '[]'::json)
    );
  `);
}

function proxyControl(body?: Record<string, unknown>): Promise<{
  posts: Array<{ saleId: string; postAction: string; upstreamStatus: number }>;
  lookups: Array<{ saleId: string; action: string }>;
  shifts: Array<{ action: string; delay: number }>;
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

async function verifySwMode(page: Page) {
  if (SW_MODE === "block") {
    const controller = await page.evaluate(() => navigator.serviceWorker?.controller ?? null);
    expect(controller).toBeNull();
    return { mode: "block", controlled: false, caches: [] as string[] };
  }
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
  const info = await page.evaluate(async () => ({
    mode: "allow",
    controlled: navigator.serviceWorker.controller !== null,
    scriptURL: navigator.serviceWorker.controller?.scriptURL ?? null,
    caches: await caches.keys(),
  }));
  expect(info.controlled).toBe(true);
  expect(info.caches.some((c) => c.startsWith("exits-pos-"))).toBe(true);
  return info;
}

async function signInStaffAndOpenSell(
  page: Page,
  staffLogin: string,
  options: { branchName?: string; registerIndex?: number } = {},
) {
  const pw = readCashierPassword();
  await page.setViewportSize({ width: 390, height: 844 });
  await seedInstallationId(page);
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "exits.pos-client.ui-preferences.v1",
      JSON.stringify({ theme: "light", locale: "en" }),
    );
  });
  await page.goto(`/sign-in?login=${encodeURIComponent(staffLogin)}`);
  await verifySwMode(page);
  await expect(page.getByLabel("Email or staff login")).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("Email or staff login").fill(staffLogin);
  await page.getByRole("textbox", { name: "Password" }).fill(pw);
  await page.getByTestId("sign-in-submit").click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"), { timeout: 60_000 });
  await expect(
    page
      .getByTestId("offline-pin-setup-page")
      .or(page.getByRole("button", { name: "Start selling" }).first())
      .or(page.getByTestId("sell-floor"))
      .or(page.getByTestId("sell-readiness-shift")),
  ).toBeVisible({ timeout: 30_000 });
  await completeOfflinePinSetupIfNeeded(page);
  await expect(
    page
      .getByRole("button", { name: "Start selling" })
      .first()
      .or(page.getByTestId("sell-floor"))
      .or(page.getByTestId("sell-readiness-shift")),
  ).toBeVisible({ timeout: 30_000 });

  if (options.branchName) {
    const branchCard = page.locator("div, section, article, li").filter({ hasText: options.branchName });
    const branchStart = branchCard.getByRole("button", { name: "Start selling" }).first();
    if (await branchStart.isVisible().catch(() => false)) {
      await branchStart.click();
    } else {
      const firstStart = page.getByRole("button", { name: "Start selling" }).first();
      if (await firstStart.isVisible().catch(() => false)) {
        await firstStart.click();
      }
    }
  } else {
    const startBtn = page.getByRole("button", { name: "Start selling" }).first();
    if (await startBtn.isVisible().catch(() => false)) {
      await startBtn.click();
    }
  }

  await expectSellEntryVisible(page);
  const openShiftTrigger = page
    .getByTestId("sell-readiness-open-shift")
    .or(page.getByRole("link", { name: "Open shift" }));
  if (await openShiftTrigger.first().isVisible().catch(() => false)) {
    await openShiftTrigger.first().click();
    await expect(page.getByTestId("shift-open-page")).toBeVisible({ timeout: 30_000 });
    const tabs = page.getByTestId("shift-register-chips").getByRole("tab");
    const idx = options.registerIndex ?? 0;
    const count = await tabs.count();
    await tabs.nth(Math.min(idx, Math.max(0, count - 1))).click();
    await page.getByTestId("shift-opening-cash").fill("500");
    await page.getByTestId("shift-open-confirm").click();
    await expect(page.getByTestId("shift-open-page")).toHaveCount(0, { timeout: 30_000 });
    await clientNavigate(page, "/sell");
  }
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30_000 });
  return verifySwMode(page);
}

async function signOutInPlace(page: Page) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("account-menu-trigger").first()).toBeVisible({ timeout: 15_000 });
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 20_000 });
}

async function signInInPlaceReal(page: Page, staffLogin: string, branchId?: string) {
  const pw = readCashierPassword();
  await expect(page.getByLabel("Email or staff login")).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Email or staff login").fill(staffLogin);
  await page.getByRole("textbox", { name: "Password" }).fill(pw);
  await page.getByTestId("sign-in-submit").click();
  await expect(
    page
      .getByTestId("offline-pin-setup-page")
      .or(page.getByRole("button", { name: "Start selling" }).first())
      .or(page.getByTestId("sell-floor"))
      .or(page.getByTestId("sell-readiness-shift")),
  ).toBeVisible({ timeout: 30_000 });
  await completeOfflinePinSetupIfNeeded(page);
  await expect(
    page
      .getByRole("button", { name: "Start selling" })
      .first()
      .or(page.getByTestId("sell-floor"))
      .or(page.getByTestId("sell-readiness-shift")),
  ).toBeVisible({ timeout: 30_000 });
  if (branchId) {
    const branchTile = page.getByTestId(`workspace-branch-${branchId}`);
    if (await branchTile.isVisible().catch(() => false)) {
      await branchTile.getByTestId("workspace-destination-start_selling").click();
    } else {
      const firstStart = page.getByRole("button", { name: "Start selling" }).first();
      if (await firstStart.isVisible().catch(() => false)) await firstStart.click();
    }
  } else {
    const startBtn = page.getByRole("button", { name: "Start selling" }).first();
    if (await startBtn.isVisible().catch(() => false)) await startBtn.click();
  }
  await expectSellEntryVisible(page);
  const openShiftTrigger = page
    .getByTestId("sell-readiness-open-shift")
    .or(page.getByRole("link", { name: "Open shift" }));
  if (await openShiftTrigger.first().isVisible().catch(() => false)) {
    await openShiftTrigger.first().click();
    await expect(page.getByTestId("shift-open-page")).toBeVisible({ timeout: 30_000 });
    await page.getByTestId("shift-register-chips").getByRole("tab").first().click();
    await page.getByTestId("shift-opening-cash").fill("500");
    await page.getByTestId("shift-open-confirm").click();
    await expect(page.getByTestId("shift-open-page")).toHaveCount(0, { timeout: 30_000 });
    await clientNavigate(page, "/sell");
  }
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30_000 });
}

async function addProductAndGoCheckout(
  page: Page,
  productId: string,
  qty: number,
  expectedAmount?: string,
) {
  await clientNavigate(page, "/sell");
  await expect(
    page.getByTestId("sell-floor").or(page.getByRole("button", { name: "Start selling" }).first()),
  ).toBeVisible({ timeout: 30_000 });
  const startBtn = page.getByRole("button", { name: "Start selling" }).first();
  if (await startBtn.isVisible().catch(() => false)) {
    await startBtn.click();
  }
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < qty; i += 1) {
    await page.getByTestId(`sell-product-${productId}`).click();
  }
  await page.getByTestId("sell-cart-bar").click();
  await expect(page.getByTestId("sell-cart-sheet")).toBeVisible();
  await page.getByTestId("sell-cart-sheet").getByTestId("sell-pay").click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible({ timeout: 30_000 });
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

async function clearCartMobile(page: Page) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible({ timeout: 30_000 });
  if (!(await page.getByTestId("sell-cart-bar").isVisible().catch(() => false))) return;
  await page.getByTestId("sell-cart-bar").click();
  const sheet = page.getByTestId("sell-cart-sheet");
  await expect(sheet).toBeVisible();
  await sheet.getByTestId("sell-cart-clear").click();
  await page
    .getByTestId("sell-cart-clear-confirm")
    .getByRole("button", { name: /clear cart/i })
    .click();
  const close = page.getByTestId("sell-cart-sheet-close");
  if (await close.isVisible().catch(() => false)) await close.click();
}

test.describe(`B6.1.4 Real-API + PostgreSQL 18 Acceptance (SW=${SW_MODE})`, () => {
  test.beforeEach(async () => {
    await proxyControl({ reset: true });
  });

  test("REAL-1: NEW-5 Scenario A (cart replacement after 409 stock rejection) and Scenario B (quantity reduction in SAME cart after 409 stock rejection) finish cleanly on HTTP 201 with exact 1 sale each", async ({
    page,
  }) => {
    const fx = readFixtures();
    setLimitedStock(1);
    const before = dbSnapshot();
    const sw = await signInStaffAndOpenSell(page, fx.cashier1.staffLogin);
    console.log(`B614_REAL REAL-1/sw=${JSON.stringify(sw)}`);

    // --- Scenario A: Limited (stock=1) -> exhaust to 0 -> 409 rejection -> clear cart -> Chips x 1 -> HTTP 201 ---
    await addProductAndGoCheckout(page, fx.products.limited.id, 1, "40");
    setLimitedStock(0);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toBeVisible({ timeout: 15_000 });
    expect(dbSnapshot().salesCount).toBe(before.salesCount);

    await clearCartMobile(page);
    await addProductAndGoCheckout(page, fx.products.chips.id, 1, "30");
    // Pre-stage Limited=2 before Chips settles so invalidatePosStockQueries sees 2 units for Scenario B!
    setLimitedStock(2);
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);
    const afterA = dbSnapshot();
    expect(afterA.salesCount - before.salesCount).toBe(1);
    expect(afterA.movements.length - before.movements.length).toBe(1);

    // --- Scenario B: Limited (stock=1) -> add qty 2 -> 409 rejection -> reduce qty to 1 in SAME cart -> HTTP 201 ---
    await addProductAndGoCheckout(page, fx.products.limited.id, 2, "80");
    setLimitedStock(1); // Only 1 unit available on PostgreSQL when Confirm hits POS API!
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toBeVisible({ timeout: 15_000 });
    expect(dbSnapshot().salesCount).toBe(afterA.salesCount);

    // Leave checkout and reduce quantity from 2 -> 1 in the SAME cart!
    await clientNavigate(page, "/sell");
    await expect(page.getByTestId("sell-floor")).toBeVisible();
    await page.getByTestId("sell-cart-bar").click();
    const sheet = page.getByTestId("sell-cart-sheet");
    await expect(sheet).toBeVisible();
    await sheet.getByRole("button", { name: "Decrease quantity" }).click();
    await expect(sheet.getByRole("button", { name: "Enter quantity" })).toHaveText("1");
    await sheet.getByTestId("sell-pay").click();
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
    await page.getByTestId("checkout-cash-received").fill("40");
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);

    const afterB = dbSnapshot();
    const limitedBal = afterB.balances.find(
      (b) => b.branch_id === fx.branch1.id && b.product_id === fx.products.limited.id,
    )!.on_hand_quantity;
    expect(afterB.salesCount - before.salesCount).toBe(2);
    expect(afterB.movements.length - before.movements.length).toBe(2);
    expect(limitedBal).toBe(0);
    console.log(
      `B614_REAL REAL-1/done=${JSON.stringify({
        swMode: SW_MODE,
        addedSales: afterB.salesCount - before.salesCount,
        addedMovements: afterB.movements.length - before.movements.length,
        limitedBalanceAfter: limitedBal,
      })}`,
    );
  });

  test("REAL-2: Cash, Manual GCash, and eligible Utang credit checkout with lost-response reconciliation persist exact 1 sale, 1 payment/credit record, and 1 stock deduction each", async ({
    page,
  }) => {
    const fx = readFixtures();
    const before = dbSnapshot();
    await signInStaffAndOpenSell(page, fx.manager1.staffLogin, { registerIndex: 1 });

    // 1. Cash lost response + initial 503 lookup -> Check again -> settles 1 Cash sale
    await addProductAndGoCheckout(page, fx.products.rice.id, 1, "25");
    await proxyControl({
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
      lookupOneShot: true,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
      { timeout: 20_000 },
    );
    await page.getByTestId("checkout-recovery-check").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    expect(dbSnapshot().salesCount - before.salesCount).toBe(1);

    // 2. Manual GCash lost response -> auto-reconciles via GET /sales/:id -> 1 ManualGCash sale
    await addProductAndGoCheckout(page, fx.products.chips.id, 1);
    await choosePaymentReal(page, "checkout-pay-gcash");
    await expect(page.getByTestId("checkout-gcash-panel")).toBeVisible();
    const gcashRef = `GC-${SW_MODE.toUpperCase()}-771`;
    await page.getByTestId("checkout-gcash-reference").fill(gcashRef);
    await proxyControl({ postAction: "forward-then-drop", postOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    expect(dbSnapshot().salesCount - before.salesCount).toBe(2);

    // 3. Utang credit lost response -> auto-reconciles via GET /sales/:id -> 1 Utang sale + 1 credit_entries row
    await addProductAndGoCheckout(page, fx.products.rice.id, 2);
    await choosePaymentReal(page, "checkout-pay-utang");
    await expect(page.getByTestId("checkout-utang-panel")).toBeVisible();
    await page.getByTestId(`checkout-customer-${fx.creditCustomer.customerId}`).click();
    await expect(page.getByTestId("checkout-utang-credit-summary")).toBeVisible({ timeout: 15_000 });
    await proxyControl({ postAction: "forward-then-drop", postOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });

    const after = dbSnapshot();
    const newSales = after.sales.slice(before.sales.length);
    expect(newSales).toHaveLength(3);
    expect(newSales.map((s) => s.payment_method)).toEqual(["Cash", "ManualGCash", "Utang"]);
    expect(newSales[1]!.gcash_reference).toBe(gcashRef);
    expect(newSales[2]!.customer_id).toBe(fx.creditCustomer.customerId);
    expect(newSales[2]!.linked_credit_entry_id).toBeTruthy();
    expect(after.creditCount - before.creditCount).toBe(1);
    expect(after.movements.length - before.movements.length).toBe(3);
    expect(newSales.every((s) => s.recorded_by === fx.manager1.userId)).toBe(true);
    console.log(
      `B614_REAL REAL-2/done=${JSON.stringify({
        swMode: SW_MODE,
        methods: newSales.map((s) => s.payment_method),
        addedCreditEntries: after.creditCount - before.creditCount,
        addedMovements: after.movements.length - before.movements.length,
      })}`,
    );
  });

  test("REAL-3: Cashier switch during delayed shift refresh never dispatches POST /sales or misattributes cashier, and R-202 delayed 401 never expires newer cashier session across two branches", async ({
    page,
  }) => {
    const fx = readFixtures();
    const before = dbSnapshot();

    // 1. Cashier 1 (Bea, Main Branch) clicks Confirm while GET /cashier-shifts/current is delayed 4,000ms
    await signInStaffAndOpenSell(page, fx.cashier1.staffLogin);
    await addProductAndGoCheckout(page, fx.products.rice.id, 1, "25");
    await proxyControl({ reset: true, shiftAction: "delay-pass", shiftDelayMs: 4000, shiftOneShot: true });
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(async () => (await proxyControl()).shifts.length).toBeGreaterThanOrEqual(1);

    // Cashier 1 signs out while shift refresh is still suspended; Cashier 2 signs into North Branch!
    await signOutInPlace(page);
    await signInInPlaceReal(page, fx.cashier2.staffLogin, fx.branch2.id);
    await page.waitForTimeout(4200); // Ensure Cashier 1's delayed shift refresh has resolved!

    // ZERO POST /api/v1/pos/sales may have been sent!
    expect((await proxyControl()).posts).toEqual([]);
    expect(dbSnapshot().salesCount).toBe(before.salesCount);

    // 2. R-202: Cashier 2 (North Branch) triggers an unknown sale, clicks Check again (delayed 3,000ms HTTP 401),
    // and signs out while that 401 is in flight; Cashier 1 signs back into Main Branch!
    await addProductAndGoCheckout(page, fx.products.chips.id, 1, "30");
    await proxyControl({
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
      lookupOneShot: true,
    });
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
      { timeout: 20_000 },
    );
    expect(dbSnapshot().salesCount - before.salesCount).toBe(1); // Carlos's North Branch sale

    await proxyControl({
      lookupAction: "delay-http:401",
      lookupDelayMs: 3500,
      lookupOneShot: true,
    });
    await page.getByTestId("checkout-recovery-check").click();
    await signOutInPlace(page);
    await signInInPlaceReal(page, fx.cashier1.staffLogin);
    await addProductAndGoCheckout(page, fx.products.rice.id, 1, "25");

    // Wait for Cashier 2's delayed 401 to land while Cashier 1 is on Main Branch checkout!
    await page.waitForTimeout(3800);
    await expect(page.getByTestId("sign-in-page")).toHaveCount(0);
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible();

    // Cashier 1 completes her Main Branch Rice x 1 sale cleanly with her own attribution & branch!
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });

    const after = dbSnapshot();
    const newSales = after.sales.slice(before.sales.length);
    expect(newSales).toHaveLength(2);
    expect(newSales[0]!.recorded_by).toBe(fx.cashier2.userId);
    expect(newSales[0]!.branch_id).toBe(fx.branch2.id);
    expect(newSales[1]!.recorded_by).toBe(fx.cashier1.userId);
    expect(newSales[1]!.branch_id).toBe(fx.branch1.id);
    console.log(
      `B614_REAL REAL-3/done=${JSON.stringify({
        swMode: SW_MODE,
        newSales: newSales.map((s) => ({ by: s.recorded_by, branch: s.branch_id, total: s.total })),
      })}`,
    );
  });

  test("REAL-4: R-204 durable multi-tab confirmation preserves Tab A hold across Tab B informational notice and reload, then allows explicit separate purchase", async ({
    context,
  }) => {
    const fx = readFixtures();
    const before = dbSnapshot();

    const tabA = await context.newPage();
    await signInStaffAndOpenSell(tabA, fx.cashier1.staffLogin);
    await addProductAndGoCheckout(tabA, fx.products.chips.id, 2, "60");
    await proxyControl({
      postAction: "forward-then-drop",
      postOneShot: true,
      lookupAction: "http:503",
    });
    await tabA.getByTestId("checkout-confirm").click();
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
      { timeout: 20_000 },
    );
    expect(dbSnapshot().salesCount - before.salesCount).toBe(1);

    // Restore lookup, reload Tab A, rebuild Chips x 2 -> Tab A is HELD!
    await proxyControl({ lookupAction: "pass" });
    await tabA.reload();
    await verifySwMode(tabA);
    await expectSellEntryVisible(tabA).catch(() => undefined);
    await addProductAndGoCheckout(tabA, fx.products.chips.id, 2, "60");
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(tabA.getByTestId("checkout-confirm")).toBeDisabled();

    // Tab B opens Rice x 1 (different cart) in the same scope, sees informational notice, and sells Rice x 1!
    const tabB = await context.newPage();
    await tabB.setViewportSize({ width: 390, height: 844 });
    await seedInstallationId(tabB);
    await tabB.goto("/sell");
    await verifySwMode(tabB);
    await expectSellEntryVisible(tabB).catch(() => undefined);
    await addProductAndGoCheckout(tabB, fx.products.rice.id, 1, "25");
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
      { timeout: 15_000 },
    );
    await expect(tabB.locator('[data-recovery-confirmation="required"]')).toHaveCount(0);
    await tabB.getByTestId("checkout-confirm").click();
    await expect(tabB.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });
    expect(dbSnapshot().salesCount - before.salesCount).toBe(2);

    // Tab A reloads and rebuilds Chips x 2 without acknowledging -> MUST STILL BE HELD!
    await tabA.reload();
    await verifySwMode(tabA);
    await expectSellEntryVisible(tabA).catch(() => undefined);
    await addProductAndGoCheckout(tabA, fx.products.chips.id, 2, "60");
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
      { timeout: 15_000 },
    );
    await expect(tabA.getByTestId("checkout-confirm")).toBeDisabled();
    expect(dbSnapshot().salesCount - before.salesCount).toBe(2);

    // Explicit acknowledgment allows intentional repeat purchase of Chips x 2 (sale #3)!
    await tabA.getByTestId("checkout-recovery-sell-separately").click();
    await expect(tabA.getByTestId("checkout-confirm")).toBeEnabled();
    await tabA.getByTestId("checkout-confirm").click();
    await expect(tabA.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 20_000 });

    const after = dbSnapshot();
    expect(after.salesCount - before.salesCount).toBe(3);
    expect(after.movements.length - before.movements.length).toBe(3);
    console.log(
      `B614_REAL REAL-4/done=${JSON.stringify({
        swMode: SW_MODE,
        addedSales: after.salesCount - before.salesCount,
        addedMovements: after.movements.length - before.movements.length,
      })}`,
    );
  });
});
