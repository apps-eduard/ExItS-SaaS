import { expect, test, type Page, type Route } from "@playwright/test";
import { fillCheckoutCashExact } from "./helpers";
import {
  E2E_BRANCH_ID,
  E2E_ORG_ID,
  E2E_USER_ID,
  clientNavigate,
  completeOfflinePinSetupIfNeeded,
  mockBoundCashierSession,
  signInAndBindCashier,
  waitForSellEntry,
} from "./mock-bound-session";
import { mockPosCatalogApi } from "./mock-pos-catalog-route";
import { MOCK_CHIPS_PRODUCT_ID, MOCK_COKE_PRODUCT_ID } from "./mock-pos-catalog";
import { E2E_SHIFT_ID } from "./mock-pos-register-shift-route";
import { prepareSellReady } from "./mock-sell-ready";

const RECOVERY_DB = "exits-pos-checkout-recovery";
const CASHIER_B_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const PRICES: Record<string, number> = { [MOCK_COKE_PRODUCT_ID]: 25, [MOCK_CHIPS_PRODUCT_ID]: 15 };
const COKE2 = [{ productId: MOCK_COKE_PRODUCT_ID, count: 2 }];
const COKE3 = [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }];
const CHIPS1 = [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 1 }];
const CHIPS2 = [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 2 }];
const CHIPS5 = [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }];

type RecordedLine = { productId: string; quantity: number };
type RecordedSale = {
  lines: RecordedLine[];
  total: number;
  payloadHash: string;
  recordedBy: string;
};

type PostRule =
  | { kind: "normal" }
  | { kind: "reject"; status: number; errorCode?: string; detail?: string }
  | { kind: "drop-before-record" }
  | { kind: "drop-after-record" }
  | { kind: "status-before-record"; status: number; errorCode?: string }
  | { kind: "replay-existing"; saleId: string; lines: RecordedLine[] };

type LookupRule =
  | { kind: "server" }
  | { kind: "network" }
  | { kind: "status"; status: number; errorCode?: string };

type B614Server = {
  recorded: Map<string, RecordedSale>;
  stockByProduct: Map<string, number>;
  posts: Array<{
    saleId: string;
    lines: RecordedLine[];
    authHeader: string | null;
    branchHeader: string | null;
  }>;
  lookups: string[];
  stockOut: string[];
  postRule: PostRule;
  lookupRule: LookupRule;
  currentActorId: () => string;
};

function createB614Server(getActorId: () => string = () => E2E_USER_ID): B614Server {
  return {
    recorded: new Map(),
    stockByProduct: new Map([
      [MOCK_COKE_PRODUCT_ID, 100],
      [MOCK_CHIPS_PRODUCT_ID, 100],
    ]),
    posts: [],
    lookups: [],
    stockOut: [],
    postRule: { kind: "normal" },
    lookupRule: { kind: "server" },
    currentActorId: getActorId,
  };
}

function totalOf(lines: RecordedLine[]) {
  return lines.reduce((sum, line) => sum + (PRICES[line.productId] ?? 0) * line.quantity, 0);
}

function saleDto(saleId: string, sale: RecordedSale) {
  return {
    saleId,
    organizationId: E2E_ORG_ID,
    saleNumber: `S-${saleId.slice(0, 4)}`,
    status: "Completed",
    paymentMethod: "Cash",
    subtotal: sale.total,
    total: sale.total,
    taxAmount: 0,
    amountTendered: sale.total,
    changeAmount: 0,
    recordedAtUtc: "2026-12-22T02:00:00Z",
    recordedBy: sale.recordedBy,
    updatedAtUtc: "2026-12-22T02:00:00Z",
    lines: sale.lines.map((line, index) => ({
      saleLineId: `99999999-9999-4999-8999-99999999999${index}`,
      productId: line.productId,
      lineNumber: index + 1,
      name: "Item",
      unitOfMeasure: "pc",
      sellingMode: "PerItem",
      unitPrice: PRICES[line.productId] ?? 0,
      quantity: line.quantity,
      lineTotal: (PRICES[line.productId] ?? 0) * line.quantity,
    })),
    shiftId: E2E_SHIFT_ID,
    shiftNumber: "S-1001",
    documentKind: "TransactionSummary",
    branchId: E2E_BRANCH_ID,
  };
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

async function routeSales(page: Page, server: B614Server) {
  await page.route("**/pos-api/api/v1/pos/sales**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname.replace(/\/$/, "");
    if (request.method() === "POST" && pathname.endsWith("/sales/quote")) {
      const body = request.postDataJSON() as { lines: RecordedLine[] };
      const total = totalOf(body.lines);
      return json(route, 200, {
        grossSubtotal: total,
        lineDiscountTotal: 0,
        saleDiscountTotal: 0,
        discountTotal: 0,
        subtotal: total,
        taxAmount: 0,
        total,
        lines: body.lines.map((line, index) => ({
          lineNumber: index + 1,
          productId: line.productId,
          name: "Item",
          unitOfMeasure: "pc",
          sellingMode: "PerItem",
          unitPrice: PRICES[line.productId] ?? 0,
          quantity: line.quantity,
          grossLineTotal: (PRICES[line.productId] ?? 0) * line.quantity,
          lineDiscountAmount: 0,
          saleDiscountAllocatedAmount: 0,
          lineTotal: (PRICES[line.productId] ?? 0) * line.quantity,
        })),
        discounts: [],
      });
    }
    if (request.method() === "POST" && pathname.endsWith("/sales")) {
      const body = request.postDataJSON() as { saleId: string; lines: RecordedLine[] };
      const lines = body.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      }));
      server.posts.push({
        saleId: body.saleId,
        lines,
        authHeader: request.headers()["authorization"] ?? null,
        branchHeader: request.headers()["x-pos-branch-id"] ?? null,
      });

      const rule = server.postRule;
      if (rule.kind === "drop-before-record") {
        return route.abort("connectionreset");
      }
      if (rule.kind === "status-before-record") {
        return json(route, rule.status, {
          title: `HTTP ${rule.status}`,
          errorCode: rule.errorCode,
        });
      }
      if (rule.kind === "reject") {
        return json(route, rule.status, {
          title: "Rejected",
          detail: rule.detail ?? "Request rejected.",
          errorCode: rule.errorCode,
        });
      }
      if (rule.kind === "replay-existing") {
        const payloadHash = JSON.stringify(rule.lines);
        const preRecorded: RecordedSale = {
          lines: rule.lines,
          total: totalOf(rule.lines),
          payloadHash,
          recordedBy: server.currentActorId(),
        };
        if (!server.recorded.has(rule.saleId)) {
          server.recorded.set(rule.saleId, preRecorded);
          server.stockOut.push(rule.saleId);
        }
        return json(route, 200, saleDto(body.saleId, preRecorded));
      }

      const payloadHash = JSON.stringify(lines);
      const earlier = server.recorded.get(body.saleId);
      if (earlier && earlier.payloadHash !== payloadHash) {
        return json(route, 409, {
          title: "Conflict",
          outcomeCode: "conflict_payload_mismatch",
          serverReference: body.saleId,
        });
      }
      if (!earlier) {
        for (const line of lines) {
          const available = server.stockByProduct.get(line.productId) ?? 100;
          if (available < line.quantity) {
            return json(route, 409, {
              title: "Insufficient stock",
              detail: "Insufficient stock for one or more lines.",
              errorCode: "pos.inventory.insufficient_stock",
            });
          }
        }
        for (const line of lines) {
          const available = server.stockByProduct.get(line.productId) ?? 100;
          server.stockByProduct.set(line.productId, available - line.quantity);
        }
      }
      const sale: RecordedSale = earlier ?? {
        lines,
        total: totalOf(lines),
        payloadHash,
        recordedBy: server.currentActorId(),
      };
      if (!earlier) {
        server.recorded.set(body.saleId, sale);
        server.stockOut.push(body.saleId);
      }
      if (rule.kind === "drop-after-record") {
        return route.abort("connectionreset");
      }
      return json(route, earlier ? 200 : 201, saleDto(body.saleId, sale)).catch(() => undefined);
    }
    if (request.method() === "GET" && /\/sales\/[0-9a-f-]+$/i.test(pathname)) {
      const saleId = pathname.split("/").pop() ?? "";
      server.lookups.push(saleId);
      const lRule = server.lookupRule;
      if (lRule.kind === "network") {
        return route.abort("connectionrefused");
      }
      if (lRule.kind === "status") {
        return json(route, lRule.status, {
          title: `HTTP ${lRule.status}`,
          errorCode: lRule.errorCode,
        });
      }
      const recorded = server.recorded.get(saleId);
      return recorded
        ? json(route, 200, saleDto(saleId, recorded))
        : json(route, 404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }
    return route.fallback();
  });
}

async function allowTwoCashiersWithDistinctTokens(page: Page) {
  let tokenSeq = 0;
  const sessionFor = (login: string) => ({
    sessionId: `22222222-2222-4222-8222-${String(++tokenSeq).padStart(12, "0")}`,
    userId: login === "cashier2" ? CASHIER_B_ID : E2E_USER_ID,
    username: login,
    displayName: login === "cashier2" ? "Cashier Two" : "Cashier One",
    email: `${login}@ORG000001`,
    accountClass: "Organization" as const,
    homeOrganizationId: E2E_ORG_ID,
    organizationContextLocked: true,
  });
  let current: ReturnType<typeof sessionFor> | null = null;
  await page.route("**/platform-api/api/v1/platform/auth/**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    if (pathname.endsWith("/auth/login") && request.method() === "POST") {
      const body = request.postDataJSON() as { usernameOrEmail?: string };
      current = sessionFor(body.usernameOrEmail ?? "cashier");
      return json(route, 200, { ...current, sessionToken: "must-not-persist" });
    }
    if (pathname.endsWith("/auth/me") && request.method() === "GET") {
      return current ? json(route, 200, current) : json(route, 401, {});
    }
    if (pathname.endsWith("/auth/token") && request.method() === "POST") {
      if (!current) {
        return json(route, 401, { errorCode: "application.auth.session_expired" });
      }
      return json(route, 200, {
        accessToken: `bearer-${current.username}-${++tokenSeq}`,
        productAccessAllowed: true,
        mappedPosRoleCode: "Cashier",
        productLocalRoleCode: "Cashier",
        organizationManagementAuthority: false,
        membershipRole: null,
      });
    }
    if (pathname.endsWith("/auth/logout") && request.method() === "POST") {
      current = null;
      return route.fulfill({ status: 204, body: "" });
    }
    return route.fallback();
  });
  return {
    currentUserId: () => current?.userId ?? E2E_USER_ID,
  };
}

async function prepareCashier(page: Page, server: B614Server) {
  await mockBoundCashierSession(page);
  await mockPosCatalogApi(page);
  await prepareSellReady(page);
  await routeSales(page, server);
}

async function addItems(page: Page, items: Array<{ productId: string; count: number }>) {
  for (const item of items) {
    for (let index = 0; index < item.count; index += 1) {
      await page.getByTestId(`sell-product-${item.productId}`).click();
    }
  }
}

async function goToCheckout(page: Page) {
  await expect(page.locator('[data-testid="sell-pay"]:visible').first()).toBeEnabled({
    timeout: 10000,
  });
  await page.locator('[data-testid="sell-pay"]:visible').first().click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
  await fillCheckoutCashExact(page);
}

async function openCheckout(page: Page, items: Array<{ productId: string; count: number }>) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
  await addItems(page, items);
  await goToCheckout(page);
}

async function leaveCheckout(page: Page) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
}

async function clearCart(page: Page) {
  await page.locator('[data-testid="sell-cart-clear"]:visible').first().click();
  await page
    .getByTestId("sell-cart-clear-confirm")
    .getByRole("button", { name: "Clear cart" })
    .click();
}

async function signOut(page: Page) {
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 15000 });
}

async function signInInPlace(page: Page, login: string) {
  const field = page.getByLabel("Email or staff login");
  await expect(field).toBeVisible({ timeout: 15000 });
  await field.fill(login);
  await page.getByRole("textbox", { name: "Password" }).fill("secret");
  await page.getByTestId("sign-in-submit").click();
  const startSelling = page.getByTestId("workspace-destination-start_selling");
  await Promise.race([
    page.getByTestId("sell-floor").waitFor({ state: "visible", timeout: 15000 }),
    startSelling.waitFor({ state: "visible", timeout: 15000 }),
    page.getByTestId("offline-pin-setup-page").waitFor({ state: "visible", timeout: 15000 }),
  ]);
  await completeOfflinePinSetupIfNeeded(page);
  await Promise.race([
    page.getByTestId("sell-floor").waitFor({ state: "visible", timeout: 15000 }),
    page.getByTestId("sell-readiness-device").waitFor({ state: "visible", timeout: 15000 }),
    page.getByTestId("sell-readiness-shift").waitFor({ state: "visible", timeout: 15000 }),
    startSelling.waitFor({ state: "visible", timeout: 15000 }),
  ]);
  if (await startSelling.isVisible().catch(() => false)) {
    await startSelling.click();
  }
  await waitForSellEntry(page);
}

async function resumeAfterReload(page: Page) {
  const startSelling = page.getByTestId("workspace-destination-start_selling");
  await Promise.race([
    page.getByTestId("sell-floor").waitFor({ state: "visible", timeout: 15000 }),
    startSelling.waitFor({ state: "visible", timeout: 15000 }),
  ]).catch(() => undefined);
  if (await startSelling.isVisible().catch(() => false)) {
    await startSelling.click();
  }
}

async function readAttempts(page: Page) {
  return page.evaluate(async (name) => {
    const listed = await indexedDB.databases();
    if (!listed.some((info) => info.name === name)) {
      return [];
    }
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name);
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
  }, RECOVERY_DB);
}

test.describe("B6.1.4 NEW-5 duplicate sale prevention & HTTP 201 vs 200 semantics", () => {
  test.use({ serviceWorkers: "block" });

  test("NEW-5 Scenario A: stock rejection followed by cart replacement finishes cleanly on HTTP 201 without false hold", async ({
    page,
  }) => {
    const server = createB614Server();
    server.stockByProduct.set(MOCK_COKE_PRODUCT_ID, 1);
    server.stockByProduct.set(MOCK_CHIPS_PRODUCT_ID, 10);
    await prepareCashier(page, server);
    await signInAndBindCashier(page);

    await openCheckout(page, COKE2);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toContainText(/not enough stock/i);
    expect(server.recorded.size).toBe(0);

    await leaveCheckout(page);
    await clearCart(page);
    await openCheckout(page, CHIPS1);
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
    expect(server.stockByProduct.get(MOCK_CHIPS_PRODUCT_ID)).toBe(9);
    await expect.poll(async () => (await readAttempts(page)).length).toBe(0);
  });

  test("NEW-5 Scenario B: stock rejection followed by quantity reduction in the SAME cart finishes cleanly on HTTP 201", async ({
    page,
  }) => {
    const server = createB614Server();
    server.stockByProduct.set(MOCK_CHIPS_PRODUCT_ID, 1);
    await prepareCashier(page, server);
    await signInAndBindCashier(page);

    await openCheckout(page, CHIPS2);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toContainText(/not enough stock/i);
    expect(server.recorded.size).toBe(0);

    await leaveCheckout(page);
    await page
      .locator(`[data-testid="sell-cart-line-${MOCK_CHIPS_PRODUCT_ID}::base"]:visible`)
      .first()
      .getByRole("button", { name: /decrease/i })
      .click();
    await expect(
      page.locator(`[data-testid="sell-cart-qty-${MOCK_CHIPS_PRODUCT_ID}::base"]:visible`).first(),
    ).toHaveText("1");
    await goToCheckout(page);
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
    expect(server.stockByProduct.get(MOCK_CHIPS_PRODUCT_ID)).toBe(0);
    await expect.poll(async () => (await readAttempts(page)).length).toBe(0);
  });

  test("delayed commit after temporary 404 retains ambiguous ID across M-3 409 concurrency conflict and holds HTTP 200 replay", async ({
    page,
  }) => {
    const server = createB614Server();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);

    // Customer 1's request drops before server persists -> temporary 404 reserves ambiguous ID.
    await openCheckout(page, CHIPS1);
    server.postRule = { kind: "drop-before-record" };
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toBeVisible();
    const ambiguousId = server.posts[0]!.saleId;

    // Customer 1 leaves; Customer 2 rings up CHIPS1 on a new cart -> M-3 409 concurrency conflict!
    await leaveCheckout(page);
    await clearCart(page);
    await openCheckout(page, CHIPS1);
    server.postRule = {
      kind: "reject",
      status: 409,
      errorCode: "pos.concurrency_conflict",
      detail: "Inventory updated concurrently. Please retry.",
    };
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toContainText(/concurrently/i);
    expect(server.posts[1]!.saleId).toBe(ambiguousId);
    // Ambiguous ID must NOT be released after temporary 404 + 409!
    expect((await readAttempts(page)).map((r) => r.saleId)).toEqual([ambiguousId]);

    // Earlier delayed commit now lands right before Customer 2's retry -> HTTP 200 idempotent replay!
    // Customer 2's cart MUST be HELD, never falsely marked paid!
    server.postRule = {
      kind: "replay-existing",
      saleId: ambiguousId,
      lines: [{ productId: MOCK_CHIPS_PRODUCT_ID, quantity: 1 }],
    };
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
    expect(server.recorded.size).toBe(1);
  });

  test("HTTP status matrix (400, 403, 422 definitive vs 408, 429, 500, 503 ambiguous) preserves exact single-sale invariant", async ({
    page,
  }) => {
    const server = createB614Server();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);

    await openCheckout(page, CHIPS1);
    for (const status of [400, 403, 422]) {
      server.postRule = {
        kind: "reject",
        status,
        detail: `Rejected with ${status}`,
      };
      await page.getByTestId("checkout-confirm").click();
      await expect(page.getByTestId("checkout-error")).toBeVisible();
      expect(server.recorded.size).toBe(0);
    }

    for (const status of [408, 429, 500, 503]) {
      server.postRule = { kind: "status-before-record", status };
      server.lookupRule = { kind: "server" };
      await page.getByTestId("checkout-confirm").click();
      await expect(page.getByTestId("checkout-error")).toBeVisible();
      expect(server.recorded.size).toBe(0);
    }

    server.postRule = { kind: "normal" };
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
  });
});

test.describe("B6.1.4 cashier/session safety during shift refresh & R-202 stale 401 isolation", () => {
  test.use({ serviceWorkers: "block" });

  test("cashier switch (and same-account re-login) during shift refresh never dispatches POST /sales or borrows newer token", async ({
    page,
  }) => {
    let authTracker = { currentUserId: () => E2E_USER_ID };
    const server = createB614Server(() => authTracker.currentUserId());
    await prepareCashier(page, server);
    authTracker = await allowTwoCashiersWithDistinctTokens(page);
    await signInAndBindCashier(page);

    await openCheckout(page, COKE2);

    // Gate GET /cashier-shifts/current during Confirm sale!
    let releaseShiftRefresh: (() => void) | null = null;
    let holdShift = true;
    await page.route("**/pos-api/api/v1/pos/cashier-shifts/current**", async (route) => {
      if (!holdShift) {
        return route.fallback();
      }
      await new Promise<void>((resolve) => {
        releaseShiftRefresh = resolve;
      });
      return route.fallback();
    });

    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => releaseShiftRefresh !== null).toBe(true);

    // Cashier A leaves & signs out while shift refresh is still suspended; Cashier B signs in!
    holdShift = false;
    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier2");
    await openCheckout(page, CHIPS1);

    // Release Cashier A's suspended shift refresh:
    releaseShiftRefresh!();
    await page.waitForTimeout(400);

    // Zero POST /sales calls may have fired!
    expect(server.posts).toEqual([]);
    expect(server.recorded.size).toBe(0);

    // Cashier B's own checkout uses Cashier B's bearer token and records cleanly!
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.posts).toHaveLength(1);
    expect(server.posts[0]!.authHeader).toMatch(/^Bearer bearer-cashier2-/);
    expect([...server.recorded.values()][0]!.recordedBy).toBe(CASHIER_B_ID);
  });

  test("R-202: delayed HTTP 401 from Cashier A after Cashier B signed in never expires Cashier B's session", async ({
    page,
  }) => {
    let authTracker = { currentUserId: () => E2E_USER_ID };
    const server = createB614Server(() => authTracker.currentUserId());
    await prepareCashier(page, server);
    authTracker = await allowTwoCashiersWithDistinctTokens(page);
    await signInAndBindCashier(page);

    await openCheckout(page, COKE3);
    server.postRule = { kind: "drop-after-record" };
    server.lookupRule = { kind: "network" };
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
    );

    // Cashier A clicks Check again; hold that lookup and later return HTTP 401 after Cashier B signs in!
    let releaseDelayed401: (() => void) | null = null;
    await page.route("**/pos-api/api/v1/pos/sales/*", async (route) => {
      if (releaseDelayed401 === null) {
        await new Promise<void>((resolve) => {
          releaseDelayed401 = resolve;
        });
        return json(route, 401, {
          title: "Unauthorized",
          errorCode: "application.auth.session_expired",
        });
      }
      return route.fallback();
    });

    await page.getByTestId("checkout-recovery-check").click();
    await expect.poll(() => releaseDelayed401 !== null).toBe(true);

    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier2");
    server.postRule = { kind: "normal" };
    server.lookupRule = { kind: "server" };
    await openCheckout(page, CHIPS2);

    // Deliver Cashier A's delayed 401 now!
    releaseDelayed401!();
    await page.waitForTimeout(500);

    // Cashier B MUST still be authenticated on checkout and complete CHIPS2 cleanly!
    await expect(page.getByTestId("sign-in-page")).toHaveCount(0);
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(2);
  });
});

for (const withLocks of [true, false]) {
  test.describe(`B6.1.4 R-204 durable multi-tab confirmation (${withLocks ? "with Web Locks" : "without Web Locks"})`, () => {
    test.use({ serviceWorkers: "block" });

    test("Tab B informational notice and separate sale never release Tab A's hold across reload", async ({
      context,
    }) => {
      if (!withLocks) {
        await context.addInitScript(() => {
          Object.defineProperty(navigator, "locks", { value: undefined, configurable: true });
        });
      }
      const server = createB614Server();

      // Tab A submits COKE3; response drops while lookup is offline; Tab A reloads with rebuilt COKE3 -> HELD!
      const tabA = await context.newPage();
      await prepareCashier(tabA, server);
      await signInAndBindCashier(tabA);
      await openCheckout(tabA, COKE3);
      server.postRule = { kind: "drop-after-record" };
      server.lookupRule = { kind: "network" };
      await tabA.getByTestId("checkout-confirm").click();
      await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
        "data-recovery-status",
        "unknown",
      );

      server.postRule = { kind: "normal" };
      server.lookupRule = { kind: "server" };
      await tabA.reload();
      await resumeAfterReload(tabA);
      await openCheckout(tabA, COKE3);
      await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
        "data-recovery-confirmation",
        "required",
      );
      await expect(tabA.getByTestId("checkout-confirm")).toBeDisabled();

      // Tab B opens CHIPS5 (different cart) in the same scope, sees informational notice, and sells CHIPS5!
      const tabB = await context.newPage();
      await prepareCashier(tabB, server);
      await signInAndBindCashier(tabB);
      await openCheckout(tabB, CHIPS5);
      await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
        "data-recovery-status",
        "recorded",
      );
      await expect(tabB.locator('[data-recovery-confirmation="required"]')).toHaveCount(0);
      await tabB.getByTestId("checkout-confirm").click();
      await expect(tabB.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
      expect(server.recorded.size).toBe(2);

      // Tab A reloads and rebuilds COKE3 without ever acknowledging -> MUST STILL BE HELD!
      await tabA.reload();
      await resumeAfterReload(tabA);
      await openCheckout(tabA, COKE3);
      await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
        "data-recovery-confirmation",
        "required",
      );
      await expect(tabA.getByTestId("checkout-confirm")).toBeDisabled();
      expect(server.recorded.size).toBe(2);

      // Explicit acknowledgment allows intentional repeat purchase of COKE3 (sale #3)!
      await tabA.getByTestId("checkout-recovery-sell-separately").click();
      await tabA.getByTestId("checkout-confirm").click();
      await expect(tabA.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
      expect(server.recorded.size).toBe(3);
      await expect.poll(async () => (await readAttempts(tabA)).length).toBe(0);
    });
  });
}
