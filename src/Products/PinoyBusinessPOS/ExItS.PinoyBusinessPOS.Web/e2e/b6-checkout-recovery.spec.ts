import { expect, test, type BrowserContext, type Page, type Route } from "@playwright/test";
import { fillCheckoutCashExact } from "./helpers";
import {
  E2E_BRANCH_ID,
  E2E_ORG_ID,
  E2E_USER_ID,
  clientNavigate,
  mockBoundCashierSession,
  signInAndBindCashier,
} from "./mock-bound-session";
import { mockPosCatalogApi } from "./mock-pos-catalog-route";
import { MOCK_COKE_PRODUCT_ID } from "./mock-pos-catalog";
import { E2E_SHIFT_ID } from "./mock-pos-register-shift-route";
import { prepareSellReady } from "./mock-sell-ready";

/**
 * B6 crash-safe online checkout. The POS API is simulated with the server's idempotency rules:
 * a sale id is recorded at most once, and GET /sales/{id} answers 404 `pos.sale.not_found`
 * for an id that was never recorded.
 */

const RECOVERY_DB = "exits-pos-checkout-recovery";
const OTHER_USER_ID = "99999999-9999-4999-8999-000000000001";

type PostMode = "respond" | "drop-after-record" | "hang";
type LookupMode = "server" | "unreachable";

type SalesServer = {
  recorded: Map<string, { amountTendered: number }>;
  posts: string[];
  lookups: string[];
  postMode: PostMode;
  lookupMode: LookupMode;
  releaseHeld: () => void;
};

function createSalesServer(): SalesServer {
  const server: SalesServer = {
    recorded: new Map(),
    posts: [],
    lookups: [],
    postMode: "respond",
    lookupMode: "server",
    releaseHeld: () => undefined,
  };
  return server;
}

function saleDto(saleId: string, amountTendered = 25) {
  return {
    saleId,
    organizationId: E2E_ORG_ID,
    saleNumber: "S-B6-0001",
    status: "Completed",
    paymentMethod: "Cash",
    subtotal: 25,
    total: 25,
    taxAmount: 0,
    amountTendered,
    changeAmount: Math.max(0, amountTendered - 25),
    recordedAtUtc: "2026-12-22T02:00:00Z",
    recordedBy: E2E_USER_ID,
    updatedAtUtc: "2026-12-22T02:00:00Z",
    lines: [
      {
        saleLineId: "99999999-9999-4999-8999-999999999999",
        productId: MOCK_COKE_PRODUCT_ID,
        lineNumber: 1,
        name: "Coca-Cola 330ml",
        sku: "COKE-330",
        unitOfMeasure: "pc",
        sellingMode: "PerItem",
        unitPrice: 25,
        quantity: 1,
        lineTotal: 25,
      },
    ],
    shiftId: E2E_SHIFT_ID,
    shiftNumber: "S-1001",
    documentKind: "TransactionSummary",
    branchId: E2E_BRANCH_ID,
  };
}

const quote = {
  grossSubtotal: 25,
  lineDiscountTotal: 0,
  saleDiscountTotal: 0,
  discountTotal: 0,
  subtotal: 25,
  taxAmount: 0,
  total: 25,
  lines: [
    {
      lineNumber: 1,
      productId: MOCK_COKE_PRODUCT_ID,
      name: "Coca-Cola 330ml",
      unitOfMeasure: "pc",
      sellingMode: "PerItem",
      unitPrice: 25,
      quantity: 1,
      grossLineTotal: 25,
      lineDiscountAmount: 0,
      saleDiscountAllocatedAmount: 0,
      lineTotal: 25,
    },
  ],
  discounts: [],
};

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });

async function routeSales(page: Page, server: SalesServer) {
  await page.route("**/pos-api/api/v1/pos/sales**", async (route) => {
    const request = route.request();
    const pathname = new URL(request.url()).pathname.replace(/\/$/, "");
    if (request.method() === "POST" && pathname.endsWith("/sales/quote")) {
      return json(route, 200, quote);
    }
    if (request.method() === "POST" && pathname.endsWith("/sales")) {
      const body = request.postDataJSON() as { saleId: string; amountTendered?: number };
      server.posts.push(body.saleId);
      const alreadyRecorded = server.recorded.has(body.saleId);
      if (!alreadyRecorded) {
        server.recorded.set(body.saleId, { amountTendered: body.amountTendered ?? 25 });
      }
      if (server.postMode === "drop-after-record") {
        return route.abort("connectionreset");
      }
      if (server.postMode === "hang") {
        await new Promise<void>((resolve) => {
          server.releaseHeld = resolve;
        });
      }
      return json(
        route,
        alreadyRecorded ? 200 : 201,
        saleDto(body.saleId, body.amountTendered ?? 25),
      ).catch(() => undefined);
    }
    if (request.method() === "GET" && /\/sales\/[0-9a-f-]+$/i.test(pathname)) {
      const saleId = pathname.split("/").pop() ?? "";
      server.lookups.push(saleId);
      if (server.lookupMode === "unreachable") {
        return route.abort("connectionrefused");
      }
      const recorded = server.recorded.get(saleId);
      return recorded
        ? json(route, 200, saleDto(saleId, recorded.amountTendered))
        : json(route, 404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }
    return route.fallback();
  });
}

/** The catalog mock answers every other POS API call with 404, so it must be registered first. */
async function prepareCashier(page: Page, server: SalesServer) {
  await mockBoundCashierSession(page);
  await mockPosCatalogApi(page);
  await prepareSellReady(page);
  await routeSales(page, server);
}

async function openCheckoutWithCoke(page: Page) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
  await page.getByTestId(`sell-product-${MOCK_COKE_PRODUCT_ID}`).click();
  await expect(page.locator('[data-testid="sell-pay"]:visible').first()).toBeEnabled({
    timeout: 10000,
  });
  await page.locator('[data-testid="sell-pay"]:visible').first().click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
  await fillCheckoutCashExact(page);
}

/** After a reload the session is still signed in; wait for the restored shell to reach Sell. */
async function resumeAfterReload(page: Page) {
  const startSelling = page.getByTestId("workspace-destination-start_selling");
  await Promise.race([
    page.getByTestId("sell-floor").waitFor({ state: "visible", timeout: 15000 }),
    page.getByTestId("new-sale-page").waitFor({ state: "visible", timeout: 15000 }),
    startSelling.waitFor({ state: "visible", timeout: 15000 }),
  ]).catch(() => undefined);
  if (await startSelling.isVisible().catch(() => false)) {
    await startSelling.click();
  }
}

async function readAttempts(page: Page) {
  return page.evaluate(async (name) => {
    // Opening a database that does not exist would create it empty; check first.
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

async function seedAttempt(page: Page, record: Record<string, unknown>) {
  await page.evaluate(
    async ({ name, row }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(name, 1);
        request.onupgradeneeded = () => {
          const store = request.result.createObjectStore("attempts", { keyPath: "saleId" });
          store.createIndex("byScope", "scopeKey");
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("attempts", "readwrite");
        tx.objectStore("attempts").put(row);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { name: RECOVERY_DB, row: record },
  );
}

function unknownAttempt(saleId: string, userId: string) {
  return {
    recordVersion: 1,
    saleId,
    scopeKey: `${userId}|${E2E_ORG_ID}|${E2E_BRANCH_ID}`,
    userId,
    organizationId: E2E_ORG_ID,
    branchId: E2E_BRANCH_ID,
    shiftId: E2E_SHIFT_ID,
    amountToPay: 25,
    lineCount: 1,
    paymentMethod: "Cash",
    cartFingerprint: "seeded",
    state: "unknown",
    createdAt: "2026-12-22T01:00:00.000Z",
    updatedAt: "2026-12-22T01:00:00.000Z",
    lastCheckedAt: null,
    leaseOwner: null,
    leaseExpiresAt: null,
  };
}

async function newSignedInPage(context: BrowserContext, server: SalesServer) {
  const page = await context.newPage();
  await prepareCashier(page, server);
  await signInAndBindCashier(page);
  return page;
}

test.describe("B6 crash-safe online checkout", () => {
  test.use({ serviceWorkers: "block" });

  test("a lost response is reconciled by reading the sale, never by a second sale", async ({
    page,
  }) => {
    const server = createSalesServer();
    server.postMode = "drop-after-record";
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);

    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.posts).toHaveLength(1);
    // Reconciliation reads the sale, and the summary page reads it again to display it.
    expect(server.lookups.length).toBeGreaterThanOrEqual(1);
    expect(new Set(server.lookups)).toEqual(new Set([server.posts[0]]));
    expect(server.recorded.size).toBe(1);
    expect(await readAttempts(page)).toEqual([]);
  });

  test("an unknown outcome survives reload and blocks a new sale until the server answers", async ({
    page,
  }) => {
    const server = createSalesServer();
    server.postMode = "drop-after-record";
    server.lookupMode = "unreachable";
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);

    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toContainText(
      "Transaction status could not be confirmed",
    );
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
    );
    const [stored] = await readAttempts(page);
    expect(stored).toMatchObject({ saleId: server.posts[0], state: "unknown" });
    expect(Object.keys(stored ?? {}).join(" ")).not.toMatch(/token|password|gcash|customer/i);

    await page.reload();
    await resumeAfterReload(page);
    await openCheckoutWithCoke(page);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
    );
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toContainText(
      "Transaction status could not be confirmed",
    );
    expect(server.posts).toHaveLength(1);

    server.lookupMode = "server";
    await page.getByTestId("checkout-recovery-check").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    await expect(page.getByTestId("checkout-recovery-view-sale")).toHaveAttribute(
      "href",
      `/sell/sales/${server.posts[0]}/summary`,
    );
    expect(server.posts).toHaveLength(1);
    // B6.1.3: the rebuilt cart has the same items, so it is held and the journal entry is kept
    // (across reloads) until the cashier decides; the decision removes it.
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );
    expect((await readAttempts(page)).map((row) => row.saleId)).toEqual([server.posts[0]]);
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await expect.poll(() => readAttempts(page)).toEqual([]);
    expect(server.posts).toHaveLength(1);
  });

  test("a browser closed mid-checkout is recovered from the server in a new tab", async ({
    context,
  }) => {
    const server = createSalesServer();
    server.postMode = "hang";
    const first = await newSignedInPage(context, server);
    await openCheckoutWithCoke(first);
    await first.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);
    await first.close({ runBeforeUnload: false });
    server.releaseHeld();

    server.postMode = "respond";
    const second = await newSignedInPage(context, server);
    await openCheckoutWithCoke(second);
    await expect(second.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    expect(server.posts).toHaveLength(1);
    expect(server.lookups).toContain(server.posts[0]);
  });

  test("a second tab cannot submit while the first tab is confirming", async ({ context }) => {
    const server = createSalesServer();
    server.postMode = "hang";
    const first = await newSignedInPage(context, server);
    const second = await newSignedInPage(context, server);
    await openCheckoutWithCoke(first);
    await openCheckoutWithCoke(second);

    await first.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);

    await second.getByTestId("checkout-confirm").click();
    await expect(second.getByTestId("checkout-error")).toContainText(
      "A sale is already being confirmed on this device",
    );
    expect(server.posts).toHaveLength(1);

    server.postMode = "respond";
    server.releaseHeld();
    await expect(first.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.posts).toHaveLength(1);
  });

  test("an unresolved attempt survives sign-out and stays invisible to another account", async ({
    page,
  }) => {
    const server = createSalesServer();
    const ownSaleId = "0b6b6b6b-0000-4000-8000-000000000001";
    const otherSaleId = "0b6b6b6b-0000-4000-8000-000000000002";
    server.recorded.set(ownSaleId, { amountTendered: 25 });
    await prepareCashier(page, server);
    await page.goto("/sign-in");
    await seedAttempt(page, unknownAttempt(otherSaleId, OTHER_USER_ID));

    await signInAndBindCashier(page);
    await page.getByTestId("account-menu-trigger").click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 15000 });
    expect((await readAttempts(page)).map((row) => row.saleId)).toEqual([otherSaleId]);

    await seedAttempt(page, unknownAttempt(ownSaleId, E2E_USER_ID));
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    expect(server.lookups).toEqual([ownSaleId]);
    expect(server.lookups).not.toContain(otherSaleId);
    // B6.1.3: the cart has the same items, so it is held and this cashier's entry is kept until
    // they decide; the decision removes only their own entry.
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );
    await page.getByTestId("checkout-recovery-sell-separately").click();
    await expect
      .poll(async () => (await readAttempts(page)).map((row) => row.saleId))
      .toEqual([otherSaleId]);
  });

  test("checkout is refused before sending when recovery storage is out of quota", async ({
    page,
  }) => {
    const server = createSalesServer();
    await page.addInitScript(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args) {
        if (this.name === "attempts") {
          throw new DOMException("Quota exceeded", "QuotaExceededError");
        }
        return put.apply(this, args as Parameters<IDBObjectStore["put"]>);
      } as IDBObjectStore["put"];
    });
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);

    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("checkout-error")).toContainText("out of storage");
    expect(server.posts).toHaveLength(0);
  });

  test("an app update waits until the checkout request settles", async ({ page }) => {
    const server = createSalesServer();
    server.postMode = "hang";
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);

    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);
    await page.evaluate(() => window.dispatchEvent(new Event("exits-pos:pwa-need-refresh")));
    await page.waitForTimeout(300);
    await expect(page.getByTestId("pwa-update-dialog")).toHaveCount(0);

    server.releaseHeld();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    await expect(page.getByTestId("pwa-update-dialog")).toBeVisible();
  });

  test("offline checkout is refused and nothing is queued or sent", async ({ page, context }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckoutWithCoke(page);

    await context.setOffline(true);
    await expect(page.getByTestId("checkout-online-required")).toBeVisible();
    await expect(page.getByTestId("checkout-confirm")).toBeDisabled();
    await context.setOffline(false);

    expect(server.posts).toHaveLength(0);
    expect(await readAttempts(page)).toEqual([]);
  });
});
