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
import { MOCK_CHIPS_PRODUCT_ID, MOCK_COKE_PRODUCT_ID } from "./mock-pos-catalog";
import { E2E_SHIFT_ID } from "./mock-pos-register-shift-route";
import { prepareSellReady } from "./mock-sell-ready";

/**
 * B6.1 regression: transaction identity and multi-tab recovery, in a real browser.
 * The POS API is simulated with the server's idempotency rules: a sale id is recorded at most
 * once, GET /sales/{id} answers 404 `pos.sale.not_found` for an unrecorded id, and a POST that
 * repeats a recorded sale id with a different payload is refused with 409 and the earlier sale id.
 */

const RECOVERY_DB = "exits-pos-checkout-recovery";
const PRICES: Record<string, number> = { [MOCK_COKE_PRODUCT_ID]: 25, [MOCK_CHIPS_PRODUCT_ID]: 15 };

type RecordedLine = { productId: string; quantity: number };
type RecordedSale = { lines: RecordedLine[]; total: number; payloadHash: string };
type PostMode = "respond" | "drop-after-record" | "drop-before-record" | "hang";
type LookupBehaviour =
  | "server"
  | "unreachable"
  | "forbidden"
  | "throttled"
  | "gated-forbidden"
  | "gated-server"
  | "server-error"
  | "unexpected-404";

type SalesServer = {
  recorded: Map<string, RecordedSale>;
  posts: Array<{ saleId: string; lines: RecordedLine[] }>;
  lookups: string[];
  postMode: PostMode;
  lookupBehaviour: LookupBehaviour;
  release: () => void;
  /** Holds `gated-server` lookups until `openLookups` is called. */
  lookupGate: Promise<void>;
  openLookups: () => void;
};

function createSalesServer(): SalesServer {
  let openLookups: () => void = () => undefined;
  const lookupGate = new Promise<void>((resolve) => {
    openLookups = resolve;
  });
  return {
    recorded: new Map(),
    posts: [],
    lookups: [],
    postMode: "respond",
    lookupBehaviour: "server",
    release: () => undefined,
    lookupGate,
    openLookups,
  };
}

function totalOf(lines: RecordedLine[]) {
  return lines.reduce((sum, line) => sum + (PRICES[line.productId] ?? 0) * line.quantity, 0);
}

function saleDto(saleId: string, sale: RecordedSale) {
  return {
    saleId,
    organizationId: E2E_ORG_ID,
    saleNumber: "S-B61-0001",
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

async function routeSales(
  page: Page,
  server: SalesServer,
  own: { lookup?: LookupBehaviour; gate?: Promise<void> } = {},
) {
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
      if (server.postMode === "drop-before-record") {
        // The request never reached the server.
        return route.abort("connectionreset");
      }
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
      server.recorded.set(body.saleId, sale);
      if (server.postMode === "drop-after-record") {
        return route.abort("connectionreset");
      }
      return json(route, earlier ? 200 : 201, saleDto(body.saleId, sale)).catch(() => undefined);
    }
    if (request.method() === "GET" && /\/sales\/[0-9a-f-]+$/i.test(pathname)) {
      const saleId = pathname.split("/").pop() ?? "";
      server.lookups.push(saleId);
      const behaviour = own.lookup ?? server.lookupBehaviour;
      if (behaviour === "unreachable") {
        return route.abort("connectionrefused");
      }
      if (behaviour === "gated-forbidden") {
        await own.gate;
        return json(route, 403, { title: "Forbidden" });
      }
      if (behaviour === "gated-server") {
        await (own.gate ?? server.lookupGate);
      }
      if (behaviour === "server-error") {
        return json(route, 503, { title: "Service unavailable" });
      }
      if (behaviour === "unexpected-404") {
        return json(route, 404, { title: "Not found" });
      }
      if (behaviour === "forbidden") {
        return json(route, 403, { title: "Forbidden" });
      }
      if (behaviour === "throttled") {
        return json(route, 429, { title: "Too many requests" });
      }
      const recorded = server.recorded.get(saleId);
      return recorded
        ? json(route, 200, saleDto(saleId, recorded))
        : json(route, 404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }
    return route.fallback();
  });
}

async function prepareCashier(
  page: Page,
  server: SalesServer,
  own: { lookup?: LookupBehaviour; gate?: Promise<void> } = {},
) {
  await mockBoundCashierSession(page);
  await mockPosCatalogApi(page);
  await prepareSellReady(page);
  await routeSales(page, server, own);
}

async function openCheckout(page: Page, items: Array<{ productId: string; count: number }>) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
  for (const item of items) {
    for (let index = 0; index < item.count; index += 1) {
      await page.getByTestId(`sell-product-${item.productId}`).click();
    }
  }
  await expect(page.locator('[data-testid="sell-pay"]:visible').first()).toBeEnabled({
    timeout: 10000,
  });
  await page.locator('[data-testid="sell-pay"]:visible').first().click();
  await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
  await fillCheckoutCashExact(page);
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

function attempt(saleId: string, state: string, extra: Record<string, unknown> = {}) {
  return {
    recordVersion: 1,
    saleId,
    scopeKey: `${E2E_USER_ID}|${E2E_ORG_ID}|${E2E_BRANCH_ID}`,
    userId: E2E_USER_ID,
    organizationId: E2E_ORG_ID,
    branchId: E2E_BRANCH_ID,
    shiftId: E2E_SHIFT_ID,
    amountToPay: 75,
    lineCount: 1,
    paymentMethod: "Cash",
    cartFingerprint: "seeded-original-cart",
    state,
    createdAt: "2026-12-22T01:00:00.000Z",
    updatedAt: "2026-12-22T01:00:00.000Z",
    lastCheckedAt: null,
    leaseOwner: null,
    leaseExpiresAt: null,
    ...extra,
  };
}

async function signedInPage(
  context: BrowserContext,
  server: SalesServer,
  own: { lookup?: LookupBehaviour; gate?: Promise<void> } = {},
) {
  const page = await context.newPage();
  await prepareCashier(page, server, own);
  await signInAndBindCashier(page);
  return page;
}

test.describe("B6.1 transaction identity and multi-tab recovery", () => {
  test.use({ serviceWorkers: "block" });

  test("an earlier sale with the same total and line count is not mistaken for a different cart", async ({
    page,
  }) => {
    const server = createSalesServer();
    const earlierSaleId = "0b610000-0000-4000-8000-000000000001";
    // The earlier request (Coke x3, 75.00, one line) committed late. Its id is reserved.
    const earlierLines = [{ productId: MOCK_COKE_PRODUCT_ID, quantity: 3 }];
    server.recorded.set(earlierSaleId, {
      lines: earlierLines,
      total: 75,
      payloadHash: JSON.stringify(earlierLines),
    });
    server.postMode = "drop-before-record";
    await prepareCashier(page, server);
    await page.goto("/sign-in");
    await seedAttempt(page, attempt(earlierSaleId, "not_recorded"));
    await signInAndBindCashier(page);

    // A different cart with the same total and the same number of lines: Chips x5 = 75.00.
    await openCheckout(page, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await page.getByTestId("checkout-confirm").click();

    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    // The cashier is not shown a paid receipt for a cart that was never charged.
    await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
    await expect(page.getByTestId("checkout-cash-page")).toBeVisible();
    expect(server.posts.map((post) => post.saleId)).toEqual([earlierSaleId]);
    expect(server.recorded.get(earlierSaleId)?.lines).toEqual(earlierLines);
  });

  test("a lost response for the same cart is still recognised and completed", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);

    server.postMode = "drop-before-record";
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("checkout-error")).toBeVisible();
    expect(server.posts).toHaveLength(1);
    const reservedId = server.posts[0]!.saleId;

    server.postMode = "drop-after-record";
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.posts.map((post) => post.saleId)).toEqual([reservedId, reservedId]);
    expect(server.recorded.size).toBe(1);
    expect(await readAttempts(page)).toEqual([]);
  });

  test("tab B's delayed 403 after tab A confirmed the sale never creates a fresh sale", async ({
    context,
  }) => {
    const server = createSalesServer();
    const saleId = "0b610000-0000-4000-8000-000000000002";
    const lines = [{ productId: MOCK_CHIPS_PRODUCT_ID, quantity: 5 }];
    server.recorded.set(saleId, { lines, total: 75, payloadHash: JSON.stringify(lines) });

    let openGate: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      openGate = resolve;
    });

    const tabB = await signedInPage(context, server, { lookup: "gated-forbidden", gate });
    await seedAttempt(tabB, attempt(saleId, "unknown"));
    await openCheckout(tabB, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "checking",
    );

    // Tab A reconciles the same sale: the server confirms it and the journal entry is removed.
    const tabA = await signedInPage(context, server, { lookup: "server" });
    await openCheckout(tabA, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    // B6.1.3: tab A's cart has the same items, so it is held and the entry is kept until its
    // cashier decides; the decision removes it.
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );
    expect((await readAttempts(tabA)).map((row) => row.saleId)).toEqual([saleId]);
    await tabA.getByTestId("checkout-recovery-sell-separately").click();
    await expect.poll(() => readAttempts(tabA)).toEqual([]);

    // Tab B's lookup now fails with a delayed 403, then the cashier confirms.
    openGate();
    // The journal entry vanished under tab B's feet: it must say so and refuse to charge again.
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "resolved_elsewhere",
    );
    await expect(tabB.getByTestId("checkout-confirm")).toBeDisabled();
    // Checking again still cannot read the sale (403), so it stays blocked.
    await tabB.getByTestId("checkout-recovery-check").click();
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "resolved_elsewhere",
    );
    await expect(tabB.getByTestId("checkout-confirm")).toBeDisabled();

    expect(server.posts).toEqual([]);
    expect(server.recorded.size).toBe(1);
    expect(await readAttempts(tabA)).toEqual([]);
  });

  test("a stale unknown view in tab B cannot charge after tab A resolved the attempt", async ({
    context,
  }) => {
    const server = createSalesServer();
    const saleId = "0b610000-0000-4000-8000-000000000004";
    const lines = [{ productId: MOCK_CHIPS_PRODUCT_ID, quantity: 5 }];
    server.recorded.set(saleId, { lines, total: 75, payloadHash: JSON.stringify(lines) });

    const tabB = await signedInPage(context, server, { lookup: "unreachable" });
    await seedAttempt(tabB, attempt(saleId, "unknown"));
    await openCheckout(tabB, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unknown",
    );

    const tabA = await signedInPage(context, server, { lookup: "server" });
    await openCheckout(tabA, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    // B6.1.3: tab A's identical cart is held and the entry kept until its cashier decides.
    await expect(tabA.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-confirmation",
      "required",
    );
    expect((await readAttempts(tabA)).map((row) => row.saleId)).toEqual([saleId]);
    await tabA.getByTestId("checkout-recovery-sell-separately").click();
    await expect.poll(() => readAttempts(tabA)).toEqual([]);

    // Tab B still shows "unknown" and the cashier confirms: the attempt it showed is gone.
    await tabB.getByTestId("checkout-confirm").click();
    await expect(tabB.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "resolved_elsewhere",
    );
    await expect(tabB.getByTestId("checkout-error")).toContainText("Another window finished");
    expect(server.posts).toEqual([]);
    expect(await readAttempts(tabB)).toEqual([]);
  });

  test.describe("without Web Locks", () => {
    test("a second tab is refused while the first tab's lease is live", async ({ context }) => {
      const server = createSalesServer();
      server.postMode = "hang";
      const withoutLocks = async () => {
        const page = await context.newPage();
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "locks", { value: undefined, configurable: true });
        });
        await prepareCashier(page, server);
        await signInAndBindCashier(page);
        return page;
      };
      const first = await withoutLocks();
      const second = await withoutLocks();
      expect(await first.evaluate(() => navigator.locks === undefined)).toBe(true);
      await openCheckout(first, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
      await openCheckout(second, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);

      await first.getByTestId("checkout-confirm").click();
      await expect.poll(() => server.posts.length).toBe(1);

      await second.getByTestId("checkout-confirm").click();
      await expect(second.getByTestId("checkout-error")).toContainText(
        "A sale is already being confirmed on this device",
      );
      expect(server.posts).toHaveLength(1);

      server.postMode = "respond";
      server.release();
      await expect(first.getByTestId("transaction-summary-page")).toBeVisible();
      expect(server.posts).toHaveLength(1);
    });
  });

  test("Check again asks the server even when the attempt is unverified", async ({ page }) => {
    const server = createSalesServer();
    const saleId = "0b610000-0000-4000-8000-000000000003";
    const lines = [{ productId: MOCK_CHIPS_PRODUCT_ID, quantity: 5 }];
    server.lookupBehaviour = "forbidden";
    await prepareCashier(page, server);
    await page.goto("/sign-in");
    await seedAttempt(page, attempt(saleId, "unverified"));
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "unverified",
    );

    server.recorded.set(saleId, { lines, total: 75, payloadHash: JSON.stringify(lines) });
    server.lookupBehaviour = "server";
    const before = server.lookups.length;
    await page.getByTestId("checkout-recovery-check").click();
    await expect(page.getByTestId("checkout-recovery")).toHaveAttribute(
      "data-recovery-status",
      "recorded",
    );
    expect(server.lookups.length).toBeGreaterThan(before);
    expect(server.posts).toEqual([]);
  });
});

/** Leaves checkout while a sale is in flight, empties the cart and builds a new one. */
async function startAnotherCart(page: Page, items: Array<{ productId: string; count: number }>) {
  await clientNavigate(page, "/sell");
  await expect(page.getByTestId("sell-floor")).toBeVisible();
  await page.locator('[data-testid="sell-cart-clear"]:visible').first().click();
  await page
    .getByTestId("sell-cart-clear-confirm")
    .getByRole("button", { name: "Clear cart" })
    .click();
  for (const item of items) {
    for (let index = 0; index < item.count; index += 1) {
      await page.getByTestId(`sell-product-${item.productId}`).click();
    }
  }
}

async function expectCartUntouched(page: Page, subtotal: string) {
  // Give any late completion time to (wrongly) act.
  await page.waitForTimeout(1000);
  await expect(page.getByTestId("transaction-summary-page")).toHaveCount(0);
  expect(new URL(page.url()).pathname).toBe("/sell");
  await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText(subtotal);
  await expect(page.getByText("Payment recorded. Sale completed.")).toHaveCount(0);
}

test.describe("B6.1.1 late completion never touches another cart", () => {
  test.use({ serviceWorkers: "block" });

  test("a delayed success for cart A leaves cart B unchanged", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);

    server.postMode = "hang";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);

    await startAnotherCart(page, [
      { productId: MOCK_COKE_PRODUCT_ID, count: 1 },
      { productId: MOCK_CHIPS_PRODUCT_ID, count: 1 },
    ]);
    await expect(page.locator('[data-testid="sell-cart-subtotal"]').first()).toContainText("40.00");

    server.postMode = "respond";
    server.release();
    await expect.poll(() => server.recorded.size).toBe(1);
    await expectCartUntouched(page, "40.00");
    expect(server.posts).toHaveLength(1);
    expect([...server.recorded.values()][0]!.total).toBe(75);
    // B6.1.4 (R-204): the sale was recorded and no active submission remains; the record moves to
    // `awaiting_decision` so an abandoned recorded sale still protects an identical rebuilt cart.
    await expect
      .poll(async () => (await readAttempts(page)).map((row) => row.state))
      .toEqual(["awaiting_decision"]);
  });

  test("a lost response reconciled after the cashier left leaves cart B unchanged", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);

    server.postMode = "drop-after-record";
    server.lookupBehaviour = "gated-server";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.lookups.length).toBe(1);

    await startAnotherCart(page, [
      { productId: MOCK_COKE_PRODUCT_ID, count: 1 },
      { productId: MOCK_CHIPS_PRODUCT_ID, count: 1 },
    ]);
    server.openLookups();
    await expectCartUntouched(page, "40.00");
    expect(server.posts).toHaveLength(1);
    expect(server.recorded.size).toBe(1);
    await expect
      .poll(async () => (await readAttempts(page)).map((row) => row.state))
      .toEqual(["awaiting_decision"]);
  });

  test("an identical cart built as a separate transaction is not cleared by the earlier one", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);

    server.postMode = "hang";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);

    // Same items, same total: a new customer's cart, not the one in flight.
    await startAnotherCart(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);
    server.postMode = "respond";
    server.release();
    await expect.poll(() => server.recorded.size).toBe(1);
    await expectCartUntouched(page, "75.00");
    expect(server.posts).toHaveLength(1);
  });

  test("a normal checkout still completes and shows its own receipt", async ({ page }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);
    await page.getByTestId("checkout-confirm").click();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.posts).toHaveLength(1);
    expect(server.recorded.size).toBe(1);
    expect(await readAttempts(page)).toEqual([]);
  });

  test("a delayed success while the cashier waits on checkout still completes that cart", async ({
    page,
  }) => {
    const server = createSalesServer();
    await prepareCashier(page, server);
    await signInAndBindCashier(page);
    await openCheckout(page, [{ productId: MOCK_COKE_PRODUCT_ID, count: 3 }]);
    server.postMode = "hang";
    await page.getByTestId("checkout-confirm").click();
    await expect.poll(() => server.posts.length).toBe(1);
    server.postMode = "respond";
    server.release();
    await expect(page.getByTestId("transaction-summary-page")).toBeVisible();
    expect(server.recorded.size).toBe(1);
  });

  for (const [label, behaviour, status] of [
    ["429", "throttled", "unknown"],
    ["5xx", "server-error", "unknown"],
    ["network", "unreachable", "unknown"],
    ["403", "forbidden", "unverified"],
    ["unexpected 404", "unexpected-404", "unverified"],
  ] as const) {
    test(`an unresolved attempt after ${label} says the payment status is unknown`, async ({
      page,
    }) => {
      const server = createSalesServer();
      server.lookupBehaviour = behaviour;
      const saleId = "0b611000-0000-4000-8000-000000000001";
      await prepareCashier(page, server);
      await page.goto("/sign-in");
      await seedAttempt(page, attempt(saleId, "unknown"));
      await signInAndBindCashier(page);
      await openCheckout(page, [{ productId: MOCK_CHIPS_PRODUCT_ID, count: 5 }]);
      const notice = page.getByTestId("checkout-recovery");
      await expect(notice).toHaveAttribute("data-recovery-status", status);
      await expect(notice).toContainText("Payment status is unknown");
      await expect(notice).not.toContainText(/charged|\bpaid\b/i);
      await expect(page.getByTestId("checkout-recovery-reference")).toContainText("0B611000");
      expect(server.posts).toEqual([]);
      expect((await readAttempts(page)).map((row) => row.saleId)).toEqual([saleId]);
    });
  }
});
