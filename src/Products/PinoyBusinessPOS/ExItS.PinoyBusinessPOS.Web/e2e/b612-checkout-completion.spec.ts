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

/**
 * B6.1.2 regression: one intended checkout produces at most one sale, whichever path confirms it
 * (Check again, reconnect, leaving and re-entering checkout, reload, sign-in again, another tab).
 * The POS API is simulated with the server's idempotency rules: a sale id is recorded at most once,
 * GET /sales/{id} answers 404 `pos.sale.not_found` for an unrecorded id, and a POST that repeats a
 * recorded id with a different payload is refused with 409. `stockOut` counts the inventory
 * deductions the server would make (one per recorded sale).
 */

const RECOVERY_DB = "exits-pos-checkout-recovery";
const PRICES: Record<string, number> = { [MOCK_COKE_PRODUCT_ID]: 25, [MOCK_CHIPS_PRODUCT_ID]: 15 };
const COKE3 = [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }];
const CHIPS5 = [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }];
const UNCONFIRMED_BANNER = "Transaction status could not be confirmed";

type RecordedLine = { productId: string; quantity: number };
type RecordedSale = { lines: RecordedLine[]; total: number; payloadHash: string };
type PostMode = "respond" | "drop-after-record" | "hang";
type LookupBehaviour = "server" | "network" | `status:${number}` | "unexpected-404" | "hang";

type SalesServer = {
  recorded: Map<string, RecordedSale>;
  posts: Array<{ saleId: string; lines: RecordedLine[] }>;
  lookups: string[];
  stockOut: string[];
  postMode: PostMode;
  lookupBehaviour: LookupBehaviour;
  release: () => void;
  /** Held status checks (`hang`); each answers from the server state when released. */
  heldLookups: Array<() => void>;
};

function createSalesServer(): SalesServer {
  return {
    recorded: new Map(),
    posts: [],
    lookups: [],
    stockOut: [],
    postMode: "respond",
    lookupBehaviour: "server",
    release: () => undefined,
    heldLookups: [],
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
    recordedBy: E2E_USER_ID,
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

async function routeSales(page: Page, server: SalesServer) {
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
      server.posts.push({ saleId: body.saleId, lines });
      if (server.postMode === "hang") {
        await new Promise<void>((resolve) => {
          server.release = resolve;
        });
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
      const sale = earlier ?? { lines, total: totalOf(lines), payloadHash };
      if (!earlier) {
        server.recorded.set(body.saleId, sale);
        server.stockOut.push(body.saleId);
      }
      if (server.postMode === "drop-after-record") {
        return route.abort("connectionreset");
      }
      return json(route, earlier ? 200 : 201, saleDto(body.saleId, sale)).catch(() => undefined);
    }
    if (request.method() === "GET" && /\/sales\/[0-9a-f-]+$/i.test(pathname)) {
      const saleId = pathname.split("/").pop() ?? "";
      server.lookups.push(saleId);
      const behaviour = server.lookupBehaviour;
      if (behaviour === "hang") {
        await new Promise<void>((resolve) => server.heldLookups.push(resolve));
      }
      if (behaviour === "network") {
        return route.abort("connectionrefused");
      }
      if (behaviour === "unexpected-404") {
        return json(route, 404, { title: "Not found" });
      }
      if (behaviour.startsWith("status:")) {
        const status = Number(behaviour.slice("status:".length));
        return json(route, status, { title: "Unavailable" });
      }
      const recorded = server.recorded.get(saleId);
      return recorded
        ? json(route, 200, saleDto(saleId, recorded))
        : json(route, 404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }
    return route.fallback();
  });
}

async function prepareCashier(page: Page, server: SalesServer) {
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

/** Back to the sell floor with the cart kept, as the cashier does with "Back to cart". */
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

/** A lost response for Coke x3: the server records the sale, the browser never hears back. */
async function loseResponse(page: Page, server: SalesServer, lookup: LookupBehaviour) {
  server.postMode = "drop-after-record";
  server.lookupBehaviour = lookup;
  await page.getByTestId("checkout-confirm").click();
  await expect.poll(() => server.posts.length).toBe(1);
  await expect(page.getByTestId("checkout-recovery")).toBeVisible();
  server.postMode = "respond";
}

/** Every button the page offers is pressed a few times; none may produce a second sale. */
async function pressEverything(page: Page) {
  for (let round = 0; round < 3; round += 1) {
    if (new URL(page.url()).pathname.includes("/summary")) {
      return;
    }
    const check = page.getByTestId("checkout-recovery-check");
    if (await check.isVisible().catch(() => false)) {
      await check.click({ timeout: 3000 }).catch(() => undefined);
    }
    const confirm = page.getByTestId("checkout-confirm");
    if (await confirm.isEnabled().catch(() => false)) {
      await confirm.click({ timeout: 3000 }).catch(() => undefined);
    }
    await page.waitForTimeout(600);
  }
}

async function expectOneSale(page: Page, server: SalesServer) {
  await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
  expect(server.recorded.size).toBe(1);
  expect(server.stockOut).toHaveLength(1);
  expect(new Set(server.posts.map((post) => post.saleId)).size).toBe(1);
  await expect.poll(async () => (await readAttempts(page)).length).toBe(0);
  // The finished cart is gone: going back shows an empty cart, nothing left to confirm again.
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
  await expect(page.locator('[data-testid="sell-cart-lines"]:visible')).toHaveCount(0);
  await expect(page.locator('[data-testid="sell-pay"]:visible').first()).toBeDisabled();
}

const lookupFailures: Array<[string, LookupBehaviour, "unknown" | "unverified"]> = [
  ["network failure", "network", "unknown"],
  ["403", "status:403", "unverified"],
  ["408", "status:408", "unknown"],
  ["429", "status:429", "unknown"],
  ["unexpected 404", "unexpected-404", "unverified"],
  ["500", "status:500", "unknown"],
  ["503", "status:503", "unknown"],
];

test.describe("B6.1.2 a recovered sale finishes its own cart and is never sold twice", () => {
  test.use({ serviceWorkers: "block" });

  for (const [label, behaviour, status] of lookupFailures) {
    test(`lost response, lookup ${label}, then Check again and Confirm: one sale`, async ({
      page,
    }) => {
      const server = createSalesServer();
      await prepareCashier(page, server);
      await signInAndBindCashier(page);
      await openCheckout(page, COKE3);
      await loseResponse(page, server, behaviour);
      await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
        "data-recovery-status",
        status,
      );
      expect(server.recorded.size).toBe(1);

      server.lookupBehaviour = "server";
      await pressEverything(page);
      await expectOneSale(page, server);
    });
  }

  test("offline after a lost response, then reconnecting finishes the cart by itself", async ({
    page,
    context,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    await context.setOffline(true);
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    server.lookupBehaviour = "server";
    await context.setOffline(false);
    await expectOneSale(page, server);
  });

  test("leaving and re-entering checkout after the sale was confirmed finishes the cart", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");

    await leaveCheckout(page);
    server.lookupBehaviour = "server";
    // Re-entering checkout confirms the sale and finishes the cart without another confirmation.
    await page.locator('[data-testid="sell-pay"]:visible').first().click();
    await pressEverything(page);
    await expectOneSale(page, server);
  });

  test("Check again shows recorded, then leaving and re-entering never sends a second sale", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    await leaveCheckout(page);
    // The cart is still unresolved while the server is unreachable: confirming sends nothing.
    await goToCheckout(page);
    await page.getByTestId("checkout-confirm").click();
    await page.waitForTimeout(800);
    expect(server.posts).toHaveLength(1);
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);

    server.lookupBehaviour = "server";
    await pressEverything(page);
    await expectOneSale(page, server);
  });

  test("another tab resolving the sale does not let this tab sell the same cart again", async ({
    context,
  }) => {
    const server = createSalesServer();
    const tabA = await context.newPage();
    await prepareCashier(tabA, server);
    await signInAndBindCashier(tabA);
    await openCheckout(tabA, COKE3);
    await loseResponse(tabA, server, "network");

    // B6.1.4 (R-204): Tab B (another cart) sees the informational notice without wiping out the
    // hold (`awaiting_decision`), and once Tab A finishes its owned sale the entry is removed.
    server.lookupBehaviour = "server";
    const tabB = await context.newPage();
    await prepareCashier(tabB, server);
    await signInAndBindCashier(tabB);
    await openCheckout(tabB, CHIPS5);
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    await expect
      .poll(async () => (await readAttempts(tabB)).map((row) => row.state))
      .toEqual(["awaiting_decision"]);

    await tabA.getByTestId("checkout-confirm").click();
    await expect(tabA.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    await expect.poll(async () => (await readAttempts(tabB)).length).toBe(0);
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
    // Tab B's cart is a separate, different purchase and still sells normally.
    await tabB.getByTestId("checkout-confirm").click();
    await expect(tabB.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
  });

  test("without Web Locks, another tab resolving the sale still never duplicates it", async ({
    context,
  }) => {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "locks", { value: undefined, configurable: true });
    });
    const server = createSalesServer();
    const tabA = await context.newPage();
    await prepareCashier(tabA, server);
    await signInAndBindCashier(tabA);
    expect(await tabA.evaluate(() => navigator.locks === undefined)).toBe(true);
    await openCheckout(tabA, COKE3);
    await loseResponse(tabA, server, "network");

    server.lookupBehaviour = "server";
    const tabB = await context.newPage();
    await prepareCashier(tabB, server);
    await signInAndBindCashier(tabB);
    await openCheckout(tabB, CHIPS5);
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );

    await pressEverything(tabA);
    await expect(tabA.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
  });
});

test.describe("B6.1.2 a cart that cannot be proven to own the sale asks the cashier", () => {
  test.use({ serviceWorkers: "block" });

  test("after a reload, an identical cart needs an explicit separate sale; then it sells once more", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");

    await page.reload();
    await resumeAfterReload(page);
    await openCheckout(page, COKE3);
    server.lookupBehaviour = "server";
    await pressEverything(page);

    const notice = page.getByTestId("checkout-recovery");
    await expect(notice).toHaveAttribute("data-recovery-status", "recorded");
    await expect(notice).not.toContainText(/charged|\bpaid\b|not recorded/i);
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    // One authoritative outcome: the stale "could not be confirmed" banner is gone.
    await expect(page.getByText(UNCONFIRMED_BANNER)).toHaveCount(0);
    expect(server.recorded.size).toBe(1);
    expect(server.posts).toHaveLength(1);

    // The customer really is buying again: the cashier says so explicitly.
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
    expect(new Set(server.posts.map((post) => post.saleId)).size).toBe(2);
  });

  test("401 on the status check: after signing in again an identical cart is not sold silently", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    server.postMode = "drop-after-record";
    server.lookupBehaviour = "status:401";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);

    // The 401 ends the session (B3): the cashier signs in again and the cart is gone.
    const login = page.getByLabel("Email or staff login");
    await expect(login).toBeVisible({ timeout: 15000 });
    server.postMode = "respond";
    server.lookupBehaviour = "server";
    await login.fill("cashier");
    await page.getByRole("textbox", { name: "Password" }).fill("secret");
    await page.getByTestId("sign-in-submit").click();
    await resumeAfterReload(page);
    await openCheckout(page, COKE3);
    await pressEverything(page);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
  });

  test("a different cart after an earlier-sale notice sells as its own sale (no 'another window')", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    await leaveCheckout(page);
    await clearCart(page);
    await addItems(page, CHIPS5);
    server.lookupBehaviour = "server";
    await goToCheckout(page);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    await expect(page.getByText(UNCONFIRMED_BANNER)).toHaveCount(0);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("handled in another window")).toHaveCount(0);
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
  });

  test("intentional identical purchases one after another are two sales", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    await openCheckout(page, COKE3);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
  });

  test("an identical purchase after a recovered sale is its own sale", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    server.lookupBehaviour = "server";
    await pressEverything(page);
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });

    await openCheckout(page, COKE3);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
  });
});

const CASHIER_B_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";

/**
 * Two cashiers on one device: the login decides who is signed in. Registered after the shared
 * mock so these session routes take precedence; everything else falls through to it.
 */
async function allowTwoCashiers(page: Page) {
  const sessionFor = (login: string) => ({
    sessionId: "22222222-2222-2222-2222-222222222222",
    userId: login === "cashier2" ? CASHIER_B_ID : E2E_USER_ID,
    username: login,
    displayName: login === "cashier2" ? "Cashier Two" : "Cashier One",
    email: `${login}@ORG000001`,
    accountClass: "Organization",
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
    if (pathname.endsWith("/auth/logout") && request.method() === "POST") {
      current = null;
      return route.fulfill({ status: 204, body: "" });
    }
    return route.fallback();
  });
}

async function signOut(page: Page) {
  await page.getByTestId("account-menu-trigger").first().click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 15000 });
}

/** Signs in on the sign-in page already shown, without reloading (pending requests survive). */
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

/** Cashier B must see nothing of cashier A's sale and sell an identical cart normally. */
async function expectCashierBUnaffected(page: Page, server: SalesServer, saleIdOfA: string) {
  const saleNumberOfA = `S-${saleIdOfA.slice(0, 4)}`;
  await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);
  await expect(page.getByText(saleNumberOfA)).toHaveCount(0);
  await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
  await page.getByTestId("checkout-confirm").click();
  await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(saleNumberOfA)).toHaveCount(0);
  expect(server.recorded.size).toBe(2);
  expect(server.stockOut).toHaveLength(2);
}

test.describe("B6.1.3 recovery stays with the cashier and branch it started in", () => {
  test.use({ serviceWorkers: "block" });

  test("cashier A's delayed Check again never shows A's sale to cashier B or holds B's identical cart", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await allowTwoCashiers(page);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    const saleIdOfA = server.posts[0]!.saleId;

    // A asks again; the answer is slow. A leaves and signs out; B signs in on the same device.
    server.lookupBehaviour = "hang";
    await page.getByTestId("checkout-recovery-check").click();
    await expect.poll(() => server.heldLookups.length).toBe(1);
    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier2");
    await openCheckout(page, COKE3);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();

    // A's answer arrives while B is at checkout with the same items.
    server.lookupBehaviour = "server";
    server.heldLookups.splice(0).forEach((release) => release());
    await page.waitForTimeout(1500);
    await expectCashierBUnaffected(page, server, saleIdOfA);
  });

  test("cashier A's delayed sale response never finishes, holds or navigates cashier B's checkout", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await allowTwoCashiers(page);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    server.postMode = "hang";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);
    const saleIdOfA = server.posts[0]!.saleId;

    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier2");
    await openCheckout(page, COKE3);

    server.postMode = "respond";
    server.release();
    await page.waitForTimeout(1500);
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
    await expectCashierBUnaffected(page, server, saleIdOfA);
  });

  test("cashier A's unresolved sale is recovered when A returns", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await allowTwoCashiers(page);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");

    server.lookupBehaviour = "hang";
    await page.getByTestId("checkout-recovery-check").click();
    await expect.poll(() => server.heldLookups.length).toBe(1);
    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier2");
    server.lookupBehaviour = "server";
    server.heldLookups.splice(0).forEach((release) => release());
    await page.waitForTimeout(1000);
    await signOut(page);

    // A is back and rings up the same items: the earlier sale is found and the cart is held.
    await signInInPlace(page, "cashier");
    await openCheckout(page, COKE3);
    const notice = page.getByTestId("checkout-recovery");
    await expect(notice).toHaveAttribute("data-recovery-status", "recorded");
    await expect(notice).toHaveAttribute("data-recovery-confirmation", "required");
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    expect(server.recorded.size).toBe(1);
  });
});

test.describe("B6.1.3 an undecided hold survives reloads and signing in again", () => {
  test.use({ serviceWorkers: "block" });

  async function expectHeld(page: Page, server: SalesServer) {
    expect(server.recorded.size).toBe(1);
    expect(server.stockOut).toHaveLength(1);
    const notice = page.getByTestId("checkout-recovery");
    await expect(notice).toHaveAttribute("data-recovery-status", "recorded", { timeout: 15000 });
    await expect(notice).toHaveAttribute("data-recovery-confirmation", "required");
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
  }

  async function holdAfterReload(page: Page, server: SalesServer) {
    await prepareCashier(page, server);
    await allowTwoCashiers(page);
    await signInAndBindCashier(page);
    await openCheckout(page, COKE3);
    await loseResponse(page, server, "network");
    await page.reload();
    await resumeAfterReload(page);
    server.lookupBehaviour = "server";
    await openCheckout(page, COKE3);
    await expectHeld(page, server);
  }

  test("reloading again without deciding keeps the identical cart held", async ({ page }) => {
    const server = createSalesServer();
    await holdAfterReload(page, server);

    await page.reload();
    await resumeAfterReload(page);
    await openCheckout(page, COKE3);
    await pressEverything(page);
    await expectHeld(page, server);
    expect(server.posts).toHaveLength(1);
  });

  test("signing out and in again without deciding keeps the identical cart held", async ({
    page,
  }) => {
    const server = createSalesServer();
    await holdAfterReload(page, server);

    await leaveCheckout(page);
    await signOut(page);
    await signInInPlace(page, "cashier");
    await openCheckout(page, COKE3);
    await pressEverything(page);
    await expectHeld(page, server);
    expect(server.posts).toHaveLength(1);
  });

  test("the hold is one decision: after 'Sell as a separate sale' identical purchases sell normally", async ({
    page,
  }) => {
    const server = createSalesServer();
    await holdAfterReload(page, server);

    await page.getByTestId("checkout-recovery-sell-separately").click();
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(2);
    await expect.poll(async () => (await readAttempts(page)).length).toBe(0);

    await page.reload();
    await resumeAfterReload(page);
    await openCheckout(page, COKE3);
    await expect(page.getByTestId("checkout-recovery")).toHaveCount(0);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(3);
    expect(server.stockOut).toHaveLength(3);
  });

  test("a different cart is never held by an undecided earlier sale", async ({ page }) => {
    const server = createSalesServer();
    await holdAfterReload(page, server);

    await page.reload();
    await resumeAfterReload(page);
    await openCheckout(page, CHIPS5);
    await expect(page.locator('[data-recovery-confirmation="required"]')).toHaveCount(0);
    await expect(page.getByTestId("checkout-confirm")).toBeEnabled();
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible({ timeout: 15000 });
    expect(server.recorded.size).toBe(2);
    expect(server.stockOut).toHaveLength(2);
  });
});