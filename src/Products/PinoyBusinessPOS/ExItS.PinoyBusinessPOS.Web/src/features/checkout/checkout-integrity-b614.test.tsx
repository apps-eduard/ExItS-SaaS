import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { getPosAccessToken, clearPosAccessToken } from "@/api/platform/pos-access-token";
import { posRequest } from "@/api/pos/pos-http";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import {
  clearPendingQuotationConvert,
  readPendingQuotationConvert,
  writePendingQuotationConvert,
} from "@/api/pos/pos-quotations-client";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { SessionCartLifecycle } from "@/cart/SessionCartLifecycle";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";
import { CheckoutCashPage } from "@/features/checkout/CheckoutCashPage";
import {
  CheckoutRecoveryJournal,
  resetCheckoutRecoveryJournalForTests,
  type CheckoutAttemptScope,
  type CheckoutLockManager,
} from "@/features/checkout/checkout-recovery-journal";
import { ShiftContextProvider } from "@/features/shifts/ShiftContextProvider";
import { SellingModeLifecycle } from "@/selling/SellingModeLifecycle";
import { SellingModeProvider } from "@/selling/SellingModeProvider";
import { SessionProvider, useSession } from "@/session/SessionProvider";
import { resetAuthenticationLostLatch } from "@/session/session-expiry";
import { WorkspaceProvider, useWorkspace } from "@/workspace/WorkspaceProvider";

const ORG_ID = "11111111-1111-4111-8111-111111111111";
const BRANCH_1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const BRANCH_2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const USER_A = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const USER_B = "cccccccc-cccc-4ccc-8ccc-ccccccccccc2";
const SHIFT_1 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";
const REGISTER_1 = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1";
const DEVICE_ID = "ffffffff-ffff-4fff-8fff-fffffffffff1";
const INSTALL_KEY = "exits.pos-client.installation-device-id.v1";
const INSTALL_ID = "99999999-9999-4999-8999-999999999999";

const COKE_ID = "10000000-0000-4000-8000-000000000001";
const CHIPS_ID = "10000000-0000-4000-8000-000000000002";

const SCOPE_A: CheckoutAttemptScope = {
  userId: USER_A,
  organizationId: ORG_ID,
  branchId: BRANCH_1,
};

function makeProduct(id: string, name: string, price: number): PosCatalogProductDto {
  return {
    productId: id,
    organizationId: ORG_ID,
    name,
    unitOfMeasure: "pc",
    sellingMode: "PerItem",
    sellingPrice: price,
    status: "Active",
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-01T00:00:00Z",
  };
}

const COKE = makeProduct(COKE_ID, "Coke", 25);
const CHIPS = makeProduct(CHIPS_ID, "Chips", 15);

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

type ActiveIdentity = {
  userId: string;
  username: string;
  displayName: string;
  organizationId: string;
  branchId: string;
  accessToken: string;
  roleCode?: string;
};

type RecordedSaleEntry = {
  saleId: string;
  payloadHash: string;
  authHeader: string | null;
  branchHeader: string | null;
  shiftId: string;
  dto: PosSaleDto;
};

function createBackendHarness(initialUser: ActiveIdentity | null = {
  userId: USER_A,
  username: "cashier1",
  displayName: "Cashier One",
  organizationId: ORG_ID,
  branchId: BRANCH_1,
  accessToken: "token-cashier-a-1",
}) {
  let activeUser: ActiveIdentity | null = initialUser;
  let tokenSeq = 1;
  let currentShift: {
    shiftId: string;
    status: string;
    organizationId: string;
    branchId: string;
  } | null = {
    shiftId: SHIFT_1,
    status: "Open",
    organizationId: ORG_ID,
    branchId: BRANCH_1,
  };

  let onShiftRefresh: (() => Promise<Response | null>) | null = null;
  let onPostSale:
    | ((ctx: {
        saleId: string;
        body: Record<string, unknown>;
        headers: Headers;
        defaultHandle: () => Response;
      }) => Promise<Response>)
    | null = null;
  let onGetSale: ((saleId: string, headers: Headers) => Promise<Response | null>) | null = null;
  const stockByProduct = new Map<string, number>([
    [COKE_ID, 100],
    [CHIPS_ID, 100],
  ]);

  const recordedSales = new Map<string, RecordedSaleEntry>();
  const postCalls: Array<{
    saleId: string;
    authHeader: string | null;
    branchHeader: string | null;
    shiftId: string;
    paymentMethod?: string;
    customerId?: string | null;
    gCashReference?: string | null;
    quotationId?: string | null;
    discounts?: unknown[];
    priceOverrides?: unknown[];
    lines: Array<{ productId: string; quantity: number }>;
  }> = [];

  function jsonResponse(status: number, body: unknown, extraHeaders?: Record<string, string>) {
    return new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
        ...extraHeaders,
      },
    });
  }

  function buildSaleDto(
    saleId: string,
    lines: Array<{ productId: string; quantity: number }>,
    paymentMethod = "Cash",
    amountTendered = 100,
    shiftId = SHIFT_1,
    extras: {
      customerId?: string | null;
      gCashReference?: string | null;
      discounts?: Array<Record<string, unknown>>;
      priceOverrides?: Array<Record<string, unknown>>;
    } = {},
  ): PosSaleDto {
    const overrides = extras.priceOverrides ?? [];
    const mapped = lines.map((line, idx) => {
      const ov = overrides.find((o) => Number(o.lineNumber ?? 1) === idx + 1);
      const unitPrice = ov
        ? Number(ov.requestedUnitPrice)
        : line.productId === COKE_ID
          ? 25
          : 15;
      const total = unitPrice * line.quantity;
      return {
        saleLineId: `99999999-9999-4999-8999-${String(idx + 1).padStart(12, "0")}`,
        lineNumber: idx + 1,
        productId: line.productId,
        sku: null,
        name: line.productId === COKE_ID ? "Coke" : "Chips",
        unitOfMeasure: "pc",
        sellingMode: "PerItem",
        unitPrice,
        quantity: line.quantity,
        grossLineTotal: total,
        lineDiscountAmount: 0,
        saleDiscountAllocatedAmount: 0,
        lineTotal: total,
      };
    });
    const gross = mapped.reduce((sum, item) => sum + item.lineTotal, 0);
    const pctDiscount = (extras.discounts ?? []).find(
      (d) => d.method === "Percentage" || d.method === "Percent",
    );
    const discountTotal = pctDiscount
      ? Number(((gross * Number(pctDiscount.value ?? 0)) / 100).toFixed(2))
      : 0;
    const total = Number((gross - discountTotal).toFixed(2));
    return {
      saleId,
      organizationId: ORG_ID,
      branchId: activeUser?.branchId ?? BRANCH_1,
      saleNumber: `S-${saleId.slice(0, 4)}`,
      status: "Completed",
      paymentMethod,
      customerId: extras.customerId ?? null,
      subtotal: total,
      discountTotal,
      taxAmount: 0,
      total,
      amountTendered: paymentMethod === "Cash" ? Math.max(amountTendered, total) : null,
      changeAmount: paymentMethod === "Cash" ? Math.max(amountTendered - total, 0) : null,
      gCashReference:
        paymentMethod === "ManualGCash" ? (extras.gCashReference ?? "GC-REF-1") : null,
      recordedAtUtc: "2026-12-22T10:00:00Z",
      updatedAtUtc: "2026-12-22T10:00:00Z",
      recordedBy: activeUser?.userId ?? USER_A,
      shiftId,
      shiftNumber: "SH-1001",
      documentKind: "TransactionSummary",
      lines: mapped,
      discounts: (extras.discounts ?? []).map((d, idx) => ({
        saleDiscountId: `88888888-8888-4888-8888-${String(idx + 1).padStart(12, "0")}`,
        scope: String(d.scope ?? "Sale"),
        method: String(d.method ?? "Percentage"),
        value: Number(d.value ?? 0),
        requestedValue: Number(d.value ?? 0),
        reason: String(d.reason ?? ""),
        calculatedAmount: discountTotal,
      })),
    } as unknown as PosSaleDto;
  }

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(rawUrl, "http://localhost");
    const pathname = url.pathname.replace(/\/$/, "");
    const method = (init?.method ?? "GET").toUpperCase();
    const headers = new Headers(init?.headers);

    if (pathname.endsWith("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-test" });
    }
    if (pathname.endsWith("/api/v1/platform/auth/me") && method === "GET") {
      if (!activeUser) return jsonResponse(401, {});
      return jsonResponse(200, {
        sessionId: "22222222-2222-4222-8222-222222222222",
        userId: activeUser.userId,
        username: activeUser.username,
        displayName: activeUser.displayName,
        email: `${activeUser.username}@ORG000001`,
        accountClass: "Organization",
        homeOrganizationId: activeUser.organizationId,
        organizationContextLocked: true,
      });
    }
    if (pathname.endsWith("/api/v1/platform/auth/login") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as { usernameOrEmail?: string };
      const login = body.usernameOrEmail ?? "cashier1";
      tokenSeq += 1;
      activeUser =
        login === "cashier2"
          ? {
              userId: USER_B,
              username: "cashier2",
              displayName: "Cashier Two",
              organizationId: ORG_ID,
              branchId: BRANCH_1,
              accessToken: `token-cashier-b-${tokenSeq}`,
            }
          : {
              userId: USER_A,
              username: "cashier1",
              displayName: "Cashier One",
              organizationId: ORG_ID,
              branchId: BRANCH_1,
              accessToken: `token-cashier-a-${tokenSeq}`,
            };
      return jsonResponse(200, {
        sessionId: `22222222-2222-4222-8222-${String(tokenSeq).padStart(12, "0")}`,
        userId: activeUser.userId,
        username: activeUser.username,
        displayName: activeUser.displayName,
        email: `${activeUser.username}@ORG000001`,
        accountClass: "Organization",
        homeOrganizationId: activeUser.organizationId,
        organizationContextLocked: true,
        sessionToken: "cookie-backed",
      });
    }
    if (pathname.endsWith("/api/v1/platform/auth/logout") && method === "POST") {
      activeUser = null;
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith("/api/v1/platform/auth/organizations") && method === "GET") {
      return jsonResponse(200, [
        { organizationId: ORG_ID, displayName: "Kizy Store", slug: "kizy-store" },
      ]);
    }
    if (pathname.endsWith(`/organizations/${ORG_ID}/branches`) && method === "GET") {
      return jsonResponse(200, [
        {
          id: BRANCH_1,
          organizationId: ORG_ID,
          code: "MAIN",
          name: "Main Branch",
          isPrimary: true,
          status: "Active",
        },
        {
          id: BRANCH_2,
          organizationId: ORG_ID,
          code: "ANNEX",
          name: "Annex Branch",
          isPrimary: false,
          status: "Active",
        },
      ]);
    }
    if (pathname.endsWith("/api/v1/platform/auth/organization-context") && method === "PUT") {
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith(`/organizations/${ORG_ID}/branch-context`) && method === "PUT") {
      const body = JSON.parse(String(init?.body ?? "{}")) as { branchId?: string };
      if (activeUser && body.branchId) {
        activeUser = { ...activeUser, branchId: body.branchId };
      }
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith("/api/v1/platform/auth/token") && method === "POST") {
      if (!activeUser) return jsonResponse(401, {});
      const roleCode = activeUser.roleCode ?? "Cashier";
      return jsonResponse(200, {
        accessToken: activeUser.accessToken,
        productAccessAllowed: true,
        mappedPosRoleCode: roleCode,
        productLocalRoleCode: roleCode,
        organizationManagementAuthority: roleCode === "Owner",
        membershipRole: roleCode === "Owner" ? "OrganizationOwner" : null,
      });
    }
    if (pathname.endsWith(`/organizations/${ORG_ID}/pos-devices/authorize`) && method === "POST") {
      return jsonResponse(200, {
        posDeviceId: DEVICE_ID,
        branchId: activeUser?.branchId ?? BRANCH_1,
        installationDeviceId: INSTALL_ID,
      });
    }
    if (pathname.endsWith(`/organizations/${ORG_ID}/members`) && method === "GET") {
      return jsonResponse(200, { items: [], totalCount: 0 });
    }
    if (pathname.endsWith(`/organizations/${ORG_ID}/notifications`) && method === "GET") {
      return jsonResponse(200, { items: [], totalCount: 0 });
    }

    // POS endpoints
    if (pathname.endsWith("/api/v1/pos/operational-branch") && method === "PUT") {
      return jsonResponse(200, {
        organizationId: ORG_ID,
        branchId: activeUser?.branchId ?? BRANCH_1,
        name: "Main Branch",
        deviceMatchesSelectedBranch: true,
        deviceBoundBranchId: activeUser?.branchId ?? BRANCH_1,
        openCashierShiftPresent: true,
      });
    }
    if (pathname.endsWith("/api/v1/pos/cashier-shifts/current") && method === "GET") {
      if (onShiftRefresh) {
        const custom = await onShiftRefresh();
        if (custom) return custom;
      }
      if (!currentShift) {
        return new Response(null, { status: 204 });
      }
      return jsonResponse(200, {
        shiftId: currentShift.shiftId,
        organizationId: currentShift.organizationId,
        shiftNumber: "SH-1001",
        status: currentShift.status,
        actorId: activeUser?.userId ?? USER_A,
        registerId: REGISTER_1,
        registerCode: "REG-1",
        registerName: "Counter 1",
        businessDate: "2026-12-22",
        openingCashAmount: 500,
        openingCashCounted: true,
        effectiveCashCountMode: "Optional",
        effectiveOpeningCashCountMode: "Optional",
        effectiveClosingCashCountMode: "Optional",
        openedAtUtc: "2026-12-22T08:00:00Z",
        openedBy: activeUser?.userId ?? USER_A,
        createdAtUtc: "2026-12-22T08:00:00Z",
        updatedAtUtc: "2026-12-22T08:00:00Z",
      });
    }
    if (pathname.includes("/api/v1/pos/payment-methods") && method === "GET") {
      return jsonResponse(200, [
        { code: "Cash", displayName: "Cash", isEnabled: true },
        { code: "ManualGCash", displayName: "GCash (Manual)", isEnabled: true },
        { code: "Utang", displayName: "Utang", isEnabled: true },
      ]);
    }
    if (pathname.includes("/api/v1/pos/customers") && method === "GET") {
      const cust1 = "77777777-7777-4777-8777-777777777771";
      const cust2 = "77777777-7777-4777-8777-777777777772";
      if (pathname.endsWith("/credit-policy")) {
        const customerId = pathname.split("/").slice(-2)[0] ?? cust1;
        return jsonResponse(200, {
          customerId,
          status: "Approved",
          creditLimit: 5000,
          defaultTermDays: 30,
          outstandingAmount: 0,
          availableCredit: 5000,
        });
      }
      if (pathname.endsWith("/checkout-search")) {
        return jsonResponse(200, {
          items: [
            {
              kind: "Customer",
              customerId: cust1,
              displayName: "Ana Santos",
              mobileNumber: "09171111111",
              status: "Active",
              creditStatus: "Approved",
              creditLimit: 5000,
              outstandingAmount: 0,
              availableCredit: 5000,
              defaultTermDays: 30,
            },
            {
              kind: "Customer",
              customerId: cust2,
              displayName: "Ben Reyes",
              mobileNumber: "09172222222",
              status: "Active",
              creditStatus: "Approved",
              creditLimit: 5000,
              outstandingAmount: 0,
              availableCredit: 5000,
              defaultTermDays: 30,
            },
          ],
          totalCount: 2,
          page: 1,
          pageSize: 20,
        });
      }
      return jsonResponse(200, { items: [], totalCount: 0, page: 1, pageSize: 20 });
    }
    if (pathname.endsWith("/api/v1/pos/sales/quote") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        lines: Array<{ productId: string; quantity: number }>;
        discounts?: Array<Record<string, unknown>>;
        priceOverrides?: Array<Record<string, unknown>>;
      };
      const dto = buildSaleDto(
        "00000000-0000-4000-8000-000000000000",
        body.lines ?? [],
        "Cash",
        100,
        SHIFT_1,
        { discounts: body.discounts, priceOverrides: body.priceOverrides },
      );
      const gross = dto.lines.reduce((s, l) => s + (l.grossLineTotal ?? l.lineTotal), 0);
      return jsonResponse(200, {
        grossSubtotal: gross,
        lineDiscountTotal: 0,
        saleDiscountTotal: dto.discountTotal ?? 0,
        discountTotal: dto.discountTotal ?? 0,
        subtotal: dto.subtotal,
        taxAmount: 0,
        total: dto.total,
        lines: dto.lines,
        discounts: (dto as PosSaleDto & { discounts?: unknown[] }).discounts ?? [],
      });
    }
    if (pathname.endsWith("/api/v1/pos/sales") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        saleId: string;
        shiftId: string;
        paymentMethod?: string;
        amountTendered?: number;
        customerId?: string | null;
        gCashReference?: string | null;
        quotationId?: string | null;
        discounts?: Array<Record<string, unknown>>;
        priceOverrides?: Array<Record<string, unknown>>;
        lines: Array<{ productId: string; quantity: number }>;
      };
      const authHeader = headers.get("authorization");
      const branchHeader = headers.get("x-pos-branch-id");
      const payloadHash =
        headers.get("x-pos-payload-hash") ?? JSON.stringify(body.lines);
      postCalls.push({
        saleId: body.saleId,
        authHeader,
        branchHeader,
        shiftId: body.shiftId,
        paymentMethod: body.paymentMethod,
        customerId: body.customerId ?? null,
        gCashReference: body.gCashReference ?? null,
        quotationId: body.quotationId ?? null,
        discounts: body.discounts,
        priceOverrides: body.priceOverrides,
        lines: body.lines,
      });

      const defaultHandle = (): Response => {
        const existing = recordedSales.get(body.saleId);
        if (existing) {
          if (existing.payloadHash !== payloadHash) {
            return jsonResponse(409, {
              title: "Conflict",
              outcomeCode: "conflict_payload_mismatch",
              serverReference: body.saleId,
            });
          }
          // Real PosIdempotencyEndpointHelper contract: HTTP 200 OK on idempotent replay!
          return jsonResponse(200, existing.dto);
        }

        for (const line of body.lines) {
          const available = stockByProduct.get(line.productId) ?? 0;
          if (line.quantity > available) {
            // PosIdempotencyAbortException rolls back without persisting an idempotency record.
            return jsonResponse(409, {
              title: "Insufficient stock",
              errorCode: "pos.inventory.insufficient_stock",
              detail: "Not enough stock for one or more items.",
            });
          }
        }
        for (const line of body.lines) {
          stockByProduct.set(
            line.productId,
            (stockByProduct.get(line.productId) ?? 0) - line.quantity,
          );
        }

        const dto = buildSaleDto(
          body.saleId,
          body.lines,
          body.paymentMethod ?? "Cash",
          body.amountTendered ?? 100,
          body.shiftId,
          {
            customerId: body.customerId ?? null,
            gCashReference: body.gCashReference ?? null,
            discounts: body.discounts,
            priceOverrides: body.priceOverrides,
          },
        );
        recordedSales.set(body.saleId, {
          saleId: body.saleId,
          payloadHash,
          authHeader,
          branchHeader,
          shiftId: body.shiftId,
          dto,
        });
        // Real SaleEndpoints / PosIdempotencyEndpointHelper contract: HTTP 201 Created on new sale!
        return jsonResponse(201, dto);
      };

      if (onPostSale) {
        return onPostSale({ saleId: body.saleId, body, headers, defaultHandle });
      }
      return defaultHandle();
    }
    if (/\/api\/v1\/pos\/sales\/[0-9a-f-]+$/i.test(pathname) && method === "GET") {
      const saleId = pathname.split("/").pop() ?? "";
      if (onGetSale) {
        const custom = await onGetSale(saleId, headers);
        if (custom) return custom;
      }
      const recorded = recordedSales.get(saleId);
      return recorded
        ? jsonResponse(200, recorded.dto)
        : jsonResponse(404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }

    return jsonResponse(200, {});
  };

  return {
    fetchImpl,
    recordedSales,
    postCalls,
    stockByProduct,
    setStock: (productId: string, qty: number) => stockByProduct.set(productId, qty),
    setCurrentShift: (next: typeof currentShift) => {
      currentShift = next;
    },
    setOnShiftRefresh: (fn: typeof onShiftRefresh) => {
      onShiftRefresh = fn;
    },
    setOnPostSale: (fn: typeof onPostSale) => {
      onPostSale = fn;
    },
    setOnGetSale: (fn: typeof onGetSale) => {
      onGetSale = fn;
    },
    jsonResponse,
  };
}

type ControllerApi = {
  cart: ReturnType<typeof useSessionCart>;
  session: ReturnType<typeof useSession>;
  workspace: ReturnType<typeof useWorkspace>;
  navigate: ReturnType<typeof useNavigate>;
};

function HarnessProbe({ onReady }: { onReady: (api: ControllerApi) => void }) {
  const cart = useSessionCart();
  const session = useSession();
  const workspace = useWorkspace();
  const navigate = useNavigate();
  useEffect(() => {
    onReady({ cart, session, workspace, navigate });
  }, [cart, session, workspace, navigate, onReady]);
  return null;
}

async function waitForBoundCashier(
  getApi: () => ControllerApi,
  options: { branchId?: string } = {},
) {
  const branchId = options.branchId ?? BRANCH_1;
  await waitFor(() => expect(getApi()?.session.status).toBe("authenticated"));
  await waitFor(() =>
    expect(["ready", "bound"]).toContain(getApi().workspace.status),
  );
  if (
    getApi().workspace.status !== "bound" ||
    getApi().workspace.boundWorkspace?.branchId !== branchId ||
    !getPosAccessToken()
  ) {
    await act(async () => {
      await getApi().workspace.bindDestination({
        experience: "start_selling",
        organizationId: ORG_ID,
        organizationDisplayName: "ExItS B614 Store",
        branchId,
        branchName: branchId === BRANCH_2 ? "Branch Two" : "Branch One",
        route: "/sell",
        labelKey: "experience.startSelling",
      });
    });
  }
  await waitFor(() => expect(getApi().workspace.status).toBe("bound"));
  await waitFor(() => expect(getPosAccessToken()).toBeTruthy());
}

function openCheckoutWithItems(
  api: ControllerApi,
  items: Array<{ product: PosCatalogProductDto; quantity: number }>,
  clearFirst = false,
) {
  act(() => {
    if (clearFirst) {
      api.cart.clear();
    }
    for (const item of items) {
      api.cart.addProduct(item.product, item.quantity);
    }
    api.navigate("/sell/checkout");
  });
}

function CheckoutHarness({
  onReady,
  children,
}: {
  onReady: (api: ControllerApi) => void;
  children?: ReactNode;
}) {
  return (
    <AppProviders>
      <MemoryRouter initialEntries={["/sell/checkout"]}>
        <SessionProvider>
          <WorkspaceProvider>
            <ShiftContextProvider>
              <SessionCartProvider>
                <SellingModeProvider>
                  <SellingModeLifecycle />
                  <SessionCartLifecycle />
                  <HarnessProbe onReady={onReady} />
                  {children}
                  <Routes>
                    <Route path="/sell/checkout" element={<CheckoutCashPage />} />
                    <Route
                      path="/sell/sales/:saleId/summary"
                      element={<div data-testid="transaction-summary-page">Paid summary</div>}
                    />
                    <Route path="/sell" element={<div data-testid="sell-page">Sell floor</div>} />
                  </Routes>
                </SellingModeProvider>
              </SessionCartProvider>
            </ShiftContextProvider>
          </WorkspaceProvider>
        </SessionProvider>
      </MemoryRouter>
    </AppProviders>
  );
}

beforeEach(() => {
  resetCheckoutRecoveryJournalForTests(null);
  globalThis.indexedDB = new IDBFactory();
  window.localStorage.setItem(INSTALL_KEY, INSTALL_ID);
  clearPosAccessToken();
  resetAuthenticationLostLatch();
});

afterEach(() => {
  resetCheckoutRecoveryJournalForTests(null);
  vi.restoreAllMocks();
  clearPosAccessToken();
  resetAuthenticationLostLatch();
});

async function fillCashTender(user: ReturnType<typeof userEvent.setup>, amount = "200") {
  const input = await screen.findByTestId("checkout-cash-received");
  await user.clear(input);
  await user.type(input, amount);
}

describe("B6.1.4 Issue 1 — NEW-5 critical duplicate sale prevention", () => {
  it("Scenario A: after a rejected checkout and cart replacement, a new HTTP 201 purchase finishes cleanly without false hold or duplicate sale", async () => {
    const backend = createBackendHarness();
    // Coke has only 1 unit in stock; Chips has 10 units.
    backend.setStock(COKE_ID, 1);
    backend.setStock(CHIPS_ID, 10);
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    // Attempt 1: Coke x 2 -> rejected with 409 pos.inventory.insufficient_stock.
    openCheckoutWithItems(api, [{ product: COKE, quantity: 2 }]);
    await fillCashTender(user, "200");
    const confirmBtn = await screen.findByTestId("checkout-confirm");
    await waitFor(() => expect(confirmBtn).toBeEnabled());
    await user.click(confirmBtn);

    await waitFor(() => expect(backend.postCalls).toHaveLength(1));
    expect(backend.recordedSales.size).toBe(0);
    expect(await screen.findByTestId("checkout-error")).toHaveTextContent(/not enough stock/i);

    // Cashier clears the cart and builds a brand-new purchase (Chips x 1).
    openCheckoutWithItems(api, [{ product: CHIPS, quantity: 1 }], true);
    await fillCashTender(user, "200");

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));

    // New purchase succeeds with HTTP 201 Created: must finish immediately, never hold as inherited!
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.size).toBe(1);
    expect(backend.stockByProduct.get(CHIPS_ID)).toBe(9);
    expect(api.cart.lines).toEqual([]);

    const checkJournal = new CheckoutRecoveryJournal({ tabId: "verify", locks: null });
    expect(await checkJournal.listAttempts(SCOPE_A)).toEqual([]);
    checkJournal.close();
  });

  it("Scenario B: after insufficient-stock rejection, reducing quantity in the SAME cart and succeeding finishes cleanly", async () => {
    const backend = createBackendHarness();
    backend.setStock(CHIPS_ID, 1);
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    // Attempt quantity 2 -> 409 insufficient_stock.
    openCheckoutWithItems(api, [{ product: CHIPS, quantity: 2 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));

    await waitFor(() => expect(backend.postCalls).toHaveLength(1));
    expect(backend.recordedSales.size).toBe(0);
    expect(await screen.findByTestId("checkout-error")).toHaveTextContent(/not enough stock/i);

    // Reduce quantity from 2 -> 1 within the SAME cart (same instanceId, incremented revision).
    const lineKey = api.cart.lines[0]!.lineKey;
    act(() => api.cart.setLineQuantity(lineKey, 1));

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));

    // Must finish immediately — historical rejected revision must not invalidate ownsSale!
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.size).toBe(1);
    expect(backend.stockByProduct.get(CHIPS_ID)).toBe(0);
    expect(api.cart.lines).toEqual([]);
  });

  it("distinguishes HTTP 201 creation from HTTP 200 replay when reusing an earlier ambiguous sale ID", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    // Seed a delayed-commit race: Cart 1 lost response, temporary 404 marked S1 not_recorded,
    // and then S1 committed on the server BEFORE Customer 2 built an identical Coke x 1 cart!
    const journalSeed = new CheckoutRecoveryJournal({ tabId: "seed", locks: null });
    const delayedSaleId = "77777777-7777-4777-8777-777777777777";
    await journalSeed.claim(
      SCOPE_A,
      {
        shiftId: SHIFT_1,
        amountToPay: 25,
        lineCount: 1,
        paymentMethod: "Cash",
        cartFingerprint: "earlier-cart-fp",
      },
      delayedSaleId,
    );
    await journalSeed.markUnknown(delayedSaleId);
    await journalSeed.markNotRecorded(delayedSaleId);
    journalSeed.close();

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    // Simulate the earlier delayed request already recorded with matching payloadHash -> HTTP 200 replay!
    backend.setOnPostSale(async ({ saleId, defaultHandle }) => {
      // First record as if the delayed request landed right before this POST arrived:
      const firstCreated = defaultHandle();
      expect(firstCreated.status).toBe(201);
      // Now return the idempotent replay (HTTP 200 OK) to Customer 2's request!
      const replay = defaultHandle();
      expect(replay.status).toBe(200);
      expect(saleId).toBe(delayedSaleId);
      return replay;
    });

    await user.click(screen.getByTestId("checkout-confirm"));

    // Because this response was HTTP 200 replay of an inherited ID, Customer 2's cart MUST be held!
    const recovery = await screen.findByTestId("checkout-recovery");
    expect(recovery).toHaveAttribute("data-recovery-status", "recorded");
    expect(recovery).toHaveAttribute("data-recovery-confirmation", "required");
    expect(screen.queryByTestId("transaction-summary-page")).toBeNull();
    expect(backend.recordedSales.size).toBe(1);
  });

  it("Scenario B + lost response: after 409 stock rejection and quantity reduction, a lost response reconciled via GET still finishes the cart cleanly", async () => {
    const backend = createBackendHarness();
    backend.setStock(CHIPS_ID, 1);
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    openCheckoutWithItems(api, [{ product: CHIPS, quantity: 2 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    expect(await screen.findByTestId("checkout-error")).toHaveTextContent(/not enough stock/i);

    // Reduce quantity to 1 in the SAME cart; server commits the sale, then network drops the HTTP response!
    act(() => {
      const line = api.cart.lines[0]!;
      api.cart.setLineQuantity(line.lineKey, 1);
    });
    backend.setOnPostSale(async ({ defaultHandle }) => {
      const created = defaultHandle();
      expect(created.status).toBe(201);
      throw new TypeError("Failed to fetch");
    });

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));

    // Reconciliation via GET /sales/:id must recognize ownership (rejected rev 1 pruned!) and finish cleanly!
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.size).toBe(1);
    expect(api.cart.lines).toEqual([]);
  });

  it("never releases an ambiguous transaction ID based solely on a temporary 404 followed by a 4xx rejection, and handles M-3 409 pos.concurrency_conflict cleanly", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);

    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    // Step 1: POST drops response -> ambiguous; immediate GET returns temporary 404.
    let ambiguousSaleId = "";
    backend.setOnPostSale(async ({ saleId }) => {
      ambiguousSaleId = saleId;
      throw new TypeError("Failed to fetch");
    });
    backend.setOnGetSale(async () =>
      backend.jsonResponse(404, { title: "Not found", errorCode: "pos.sale.not_found" }),
    );
    await user.click(screen.getByTestId("checkout-confirm"));
    expect(await screen.findByTestId("checkout-error")).toBeInTheDocument();
    backend.setOnGetSale(null);

    // Step 2: Retry under the reserved ambiguous ID encounters M-3 retriable 409 pos.concurrency_conflict!
    let retriedSaleId = "";
    backend.setOnPostSale(async ({ saleId }) => {
      retriedSaleId = saleId;
      return backend.jsonResponse(409, {
        title: "Concurrency conflict",
        detail: "Inventory changed concurrently. Please try again.",
        errorCode: "pos.concurrency_conflict",
      });
    });
    await user.click(screen.getByTestId("checkout-confirm"));
    expect(await screen.findByTestId("checkout-error")).toHaveTextContent(
      /Inventory changed concurrently/i,
    );
    expect(retriedSaleId).toBe(ambiguousSaleId);

    // Ambiguous ID MUST STILL BE RETAINED as `not_recorded` (never released after temporary 404 + 409)!
    const probe = new CheckoutRecoveryJournal({ tabId: "probe-ambiguous", locks: null });
    const retained = await probe.listAttempts(SCOPE_A);
    expect(retained).toHaveLength(1);
    expect(retained[0]!.saleId).toBe(ambiguousSaleId);
    expect(retained[0]!.state).toBe("not_recorded");
    probe.close();

    // Step 3: Next retry succeeds with HTTP 201 Created under that exact retained ID and finishes cleanly!
    backend.setOnPostSale(null);
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.has(ambiguousSaleId)).toBe(true);
    expect(backend.recordedSales.size).toBe(1);
  });
});

describe("B6.1.4 Issue 2 — HIGH cashier/session/shift safety during shift refresh & request preparation", () => {
  it("prevents Cashier A's submission from borrowing Cashier B's access token when cashier switches during shift refresh", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    // Pause the pre-checkout shift refresh!
    const shiftEntered = deferred<void>();
    const shiftGate = deferred<Response | null>();
    backend.setOnShiftRefresh(() => {
      shiftEntered.resolve();
      return shiftGate.promise;
    });

    const clickPromise = user.click(screen.getByTestId("checkout-confirm"));
    await shiftEntered.promise;

    // While shift refresh is suspended, Cashier A signs out and Cashier B signs in and binds workspace!
    backend.setOnShiftRefresh(null);
    await act(async () => {
      await api.session.signOut();
    });
    await act(async () => {
      await api.session.signIn("cashier2", "secret");
    });
    await waitForBoundCashier(() => api);
    expect(api.session.session?.userId).toBe(USER_B);
    expect(getPosAccessToken()).toMatch(/^token-cashier-b-/);

    // Release Cashier A's suspended shift refresh and let async idempotency + fetch settle!
    await act(async () => {
      shiftGate.resolve(null);
      await clickPromise;
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    // Cashier A's stale submission MUST NOT dispatch POST /sales or borrow Cashier B's token!
    expect(backend.postCalls).toEqual([]);
    expect(backend.recordedSales.size).toBe(0);

    // Unsent claim must be safely released so no false unknown attempt blocks Cashier A later.
    const probe = new CheckoutRecoveryJournal({ tabId: "probe-after", locks: null });
    expect(await probe.listAttempts(SCOPE_A)).toEqual([]);
    probe.close();
  });

  it("prevents stale submission after sign-out followed by sign-in to the SAME account during shift refresh", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    const shiftEntered = deferred<void>();
    const shiftGate = deferred<Response | null>();
    backend.setOnShiftRefresh(() => {
      shiftEntered.resolve();
      return shiftGate.promise;
    });

    const clickPromise = user.click(screen.getByTestId("checkout-confirm"));
    await shiftEntered.promise;

    // Cashier A signs out and signs back in to the SAME account (cashier1)!
    backend.setOnShiftRefresh(null);
    await act(async () => {
      await api.session.signOut();
    });
    await act(async () => {
      await api.session.signIn("cashier1", "secret");
    });
    await waitForBoundCashier(() => api);
    expect(api.session.session?.userId).toBe(USER_A);
    expect(getPosAccessToken()).toMatch(/^token-cashier-a-[2-9]/);

    await act(async () => {
      shiftGate.resolve(null);
      await clickPromise;
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(backend.postCalls).toEqual([]);
    expect(backend.recordedSales.size).toBe(0);
    const probe = new CheckoutRecoveryJournal({ tabId: "probe-same-after", locks: null });
    expect(await probe.listAttempts(SCOPE_A)).toEqual([]);
    probe.close();
  });

  it("blocks checkout dispatch and releases unsent claim when shift refresh fails or reveals a closed shift", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    // Simulate shift refresh failing with HTTP 500 during Confirm sale:
    backend.setOnShiftRefresh(async () =>
      backend.jsonResponse(500, { title: "Shift service unavailable" }),
    );

    await user.click(screen.getByTestId("checkout-confirm"));
    expect(await screen.findByTestId("checkout-error")).toBeInTheDocument();

    // Must NOT dispatch POST /sales after a failed shift refresh!
    expect(backend.postCalls).toEqual([]);
    expect(backend.recordedSales.size).toBe(0);

    const probe = new CheckoutRecoveryJournal({ tabId: "probe-shift-fail", locks: null });
    expect(await probe.listAttempts(SCOPE_A)).toEqual([]);
    probe.close();

    // Also verify when shift refresh returns 404 (shift closed remotely on another terminal):
    backend.setOnShiftRefresh(async () =>
      backend.jsonResponse(404, {
        title: "Not found",
        errorCode: "pos.cashier_shift.not_found",
      }),
    );
    await user.click(screen.getByTestId("checkout-confirm"));
    expect(await screen.findByTestId("checkout-blocked")).toBeInTheDocument();
    expect(backend.postCalls).toEqual([]);
    expect(backend.recordedSales.size).toBe(0);

    const probeClosed = new CheckoutRecoveryJournal({ tabId: "probe-shift-closed", locks: null });
    expect(await probeClosed.listAttempts(SCOPE_A)).toEqual([]);
    probeClosed.close();
  });

  it("blocks dispatch immediately before fetch when branch or cashier changes during async request preparation", async () => {
    const backend = createBackendHarness();
    vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

    let api!: ControllerApi;
    const user = userEvent.setup();
    render(<CheckoutHarness onReady={(next) => (api = next)} />);

    await waitForBoundCashier(() => api, { branchId: BRANCH_1 });
    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await fillCashTender(user, "200");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    // Shift refresh succeeds normally; then during async idempotency header preparation
    // (`crypto.subtle.digest`, AFTER shift refresh succeeded and right BEFORE `fetch()`),
    // the active branch switches to BRANCH_2!
    let shiftRefreshed = false;
    backend.setOnShiftRefresh(async () => {
      shiftRefreshed = true;
      return null;
    });
    const originalDigest = crypto.subtle.digest.bind(crypto.subtle);
    const digestEntered = deferred<void>();
    const digestGate = deferred<void>();
    vi.spyOn(crypto.subtle, "digest").mockImplementation(async (algorithm, data) => {
      const hash = await originalDigest(algorithm, data);
      if (shiftRefreshed) {
        digestEntered.resolve();
        await digestGate.promise;
      }
      return hash;
    });

    const clickPromise = user.click(screen.getByTestId("checkout-confirm"));
    await digestEntered.promise;

    await act(async () => {
      await api.workspace.bindDestination({
        experience: "start_selling",
        organizationId: ORG_ID,
        organizationDisplayName: "ExItS B614 Store",
        branchId: BRANCH_2,
        branchName: "Branch Two",
        route: "/sell",
        labelKey: "experience.startSelling",
      });
    });
    await waitFor(() => expect(api.workspace.boundWorkspace?.branchId).toBe(BRANCH_2));

    await act(async () => {
      digestGate.resolve();
      await clickPromise;
      await new Promise((resolve) => setTimeout(resolve, 40));
    });

    expect(backend.postCalls).toEqual([]);
    expect(backend.recordedSales.size).toBe(0);

    const probe = new CheckoutRecoveryJournal({ tabId: "probe-branch-switch", locks: null });
    expect(await probe.listAttempts(SCOPE_A)).toEqual([]);
    probe.close();
  });
});

describe("B6.1.4 Issue 3 — R-202 stale authentication failure isolation", () => {
  it("a delayed HTTP 401 from Cashier A does not expire or clear Cashier B's newer session", async () => {
    const delayed401 = deferred<Response>();
    const backend = createBackendHarness();
    const baseFetch = backend.fetchImpl;

    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (rawUrl.includes("/api/v1/pos/slow-probe")) {
        return delayed401.promise;
      }
      return baseFetch(input, init);
    });

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    // Cashier A fires an authenticated POS request that stalls on the network.
    const staleReqPromise = posRequest<unknown>({
      method: "GET",
      path: "/api/v1/pos/slow-probe",
      workspace: { organizationId: ORG_ID, branchId: BRANCH_1 },
    }).catch((err: unknown) => err);

    // Cashier A signs out and Cashier B signs in!
    await act(async () => {
      await api.session.signOut();
    });
    await act(async () => {
      await api.session.signIn("cashier2", "secret");
    });
    await waitForBoundCashier(() => api);
    expect(api.session.session?.userId).toBe(USER_B);
    expect(getPosAccessToken()).toMatch(/^token-cashier-b-/);
    const cashierBToken = getPosAccessToken();

    // Now Cashier A's delayed POS request comes back with HTTP 401!
    await act(async () => {
      delayed401.resolve(
        backend.jsonResponse(401, {
          title: "Unauthorized",
          errorCode: "application.auth.session_expired",
        }),
      );
      await staleReqPromise;
    });

    // Cashier B's session MUST remain authenticated with Cashier B's token intact!
    expect(api.session.status).toBe("authenticated");
    expect(api.session.session?.userId).toBe(USER_B);
    expect(getPosAccessToken()).toBe(cashierBToken);
  });

  it("a delayed HTTP 401 from an earlier sign-in to the SAME account does not expire the reauthenticated session", async () => {
    const delayed401 = deferred<Response>();
    const backend = createBackendHarness();
    const baseFetch = backend.fetchImpl;

    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (rawUrl.includes("/api/v1/pos/slow-same-user")) {
        return delayed401.promise;
      }
      return baseFetch(input, init);
    });

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    const staleReqPromise = posRequest<unknown>({
      method: "GET",
      path: "/api/v1/pos/slow-same-user",
      workspace: { organizationId: ORG_ID, branchId: BRANCH_1 },
    }).catch((err: unknown) => err);

    await act(async () => {
      await api.session.signOut();
    });
    await act(async () => {
      await api.session.signIn("cashier1", "secret");
    });
    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toMatch(/^token-cashier-a-[2-9]/);
    const reauthToken = getPosAccessToken();

    await act(async () => {
      delayed401.resolve(
        backend.jsonResponse(401, {
          title: "Unauthorized",
          errorCode: "application.auth.session_expired",
        }),
      );
      await staleReqPromise;
    });

    expect(api.session.status).toBe("authenticated");
    expect(api.session.session?.userId).toBe(USER_A);
    expect(getPosAccessToken()).toBe(reauthToken);
  });

  it("a genuine HTTP 401 for the active session still expires the session and clears the POS token", async () => {
    const backend = createBackendHarness();
    const baseFetch = backend.fetchImpl;

    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (rawUrl.includes("/api/v1/pos/genuine-401")) {
        return Promise.resolve(
          backend.jsonResponse(401, {
            title: "Unauthorized",
            errorCode: "application.auth.session_expired",
          }),
        );
      }
      return baseFetch(input, init);
    });

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);
    expect(getPosAccessToken()).toBe("token-cashier-a-1");

    await act(async () => {
      await posRequest<unknown>({
        method: "GET",
        path: "/api/v1/pos/genuine-401",
        workspace: { organizationId: ORG_ID, branchId: BRANCH_1 },
      }).catch(() => undefined);
    });

    expect(api.session.status).toBe("expired");
    expect(getPosAccessToken()).toBeNull();
  });
});

describe("B6.1.4 Issue 4 — R-204 durable multi-tab confirmation", () => {
  it.each([
    ["with Web Locks", true],
    ["without Web Locks (lease fallback)", false],
  ])(
    "an informational notice (and different purchase) in Tab B never releases Tab A's unacknowledged hold across reloads (%s)",
    async (_label, useLocks) => {
      const originalLocks = navigator.locks;
      const lockHeld = new Set<string>();
      const fakeLockMgr: CheckoutLockManager = {
        async request(name, _options, callback) {
          if (lockHeld.has(name)) return callback(null);
          lockHeld.add(name);
          try {
            return await callback({ name });
          } finally {
            lockHeld.delete(name);
          }
        },
        async query() {
          return { held: [...lockHeld].map((name) => ({ name })) };
        },
      };
      Object.defineProperty(navigator, "locks", {
        value: useLocks ? fakeLockMgr : undefined,
        configurable: true,
      });

      try {
        const backend = createBackendHarness();
        vi.spyOn(globalThis, "fetch").mockImplementation(backend.fetchImpl);

        // Seed an earlier recorded sale (Coke x 3) whose response was lost before reload.
        backend.setOnPostSale(async ({ defaultHandle }) => {
          defaultHandle();
          throw new TypeError("Failed to fetch");
        });

        const user = userEvent.setup();

        // Initial submission loses response after server commit and lands in unknown recovery.
        resetCheckoutRecoveryJournalForTests(
          new CheckoutRecoveryJournal({
            tabId: "tab-a-initial",
            locks: useLocks ? fakeLockMgr : null,
          }),
        );
        let initialApi!: ControllerApi;
        const firstMount = render(<CheckoutHarness onReady={(next) => (initialApi = next)} />);
        await waitForBoundCashier(() => initialApi);
        openCheckoutWithItems(initialApi, [{ product: COKE, quantity: 3 }]);
        await fillCashTender(user, "200");
        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
        backend.setOnGetSale(async () =>
          backend.jsonResponse(503, { title: "Unavailable" }),
        );
        await user.click(screen.getByTestId("checkout-confirm"));
        const initialRecovery = await screen.findByTestId("checkout-recovery");
        await waitFor(() =>
          expect(initialRecovery).toHaveAttribute("data-recovery-status", "unknown"),
        );
        expect(backend.recordedSales.size).toBe(1);
        firstMount.unmount();

        // Server lookup is healthy again.
        backend.setOnPostSale(null);
        backend.setOnGetSale(null);

        // Tab A reloads and rebuilds the identical Coke x 3 cart -> Tab A is HELD!
        resetCheckoutRecoveryJournalForTests(
          new CheckoutRecoveryJournal({
            tabId: "tab-a-reload-1",
            locks: useLocks ? fakeLockMgr : null,
          }),
        );
        let tabAApi!: ControllerApi;
        const tabAMount1 = render(<CheckoutHarness onReady={(next) => (tabAApi = next)} />);
        await waitForBoundCashier(() => tabAApi);
        openCheckoutWithItems(tabAApi, [{ product: COKE, quantity: 3 }]);
        const tabARecovery1 = await screen.findByTestId("checkout-recovery");
        await waitFor(() =>
          expect(tabARecovery1).toHaveAttribute("data-recovery-confirmation", "required"),
        );
        expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
        tabAMount1.unmount();

        // Tab B opens a DIFFERENT cart (Chips x 2) in the same scope, sees the informational notice,
        // AND completes its legitimate different purchase!
        resetCheckoutRecoveryJournalForTests(
          new CheckoutRecoveryJournal({
            tabId: "tab-b",
            locks: useLocks ? fakeLockMgr : null,
          }),
        );
        let tabBApi!: ControllerApi;
        const tabBMount = render(<CheckoutHarness onReady={(next) => (tabBApi = next)} />);
        await waitForBoundCashier(() => tabBApi);
        openCheckoutWithItems(tabBApi, [{ product: CHIPS, quantity: 2 }]);
        const tabBNotice = await screen.findByTestId("checkout-recovery");
        await waitFor(() =>
          expect(tabBNotice).toHaveAttribute("data-recovery-status", "recorded"),
        );
        expect(tabBNotice).not.toHaveAttribute("data-recovery-confirmation", "required");
        await fillCashTender(user, "200");
        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
        await user.click(screen.getByTestId("checkout-confirm"));
        await waitFor(() =>
          expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull(),
        );
        expect(backend.recordedSales.size).toBe(2);
        tabBMount.unmount();

        // Tab A reloads and rebuilds Coke x 3 without ever having clicked "Sell as a separate sale":
        // Tab A MUST STILL BE HELD — Confirm MUST NOT create an unacknowledged duplicate sale!
        resetCheckoutRecoveryJournalForTests(
          new CheckoutRecoveryJournal({
            tabId: "tab-a-reload-2",
            locks: useLocks ? fakeLockMgr : null,
          }),
        );
        let tabAReloadApi!: ControllerApi;
        const tabAMount2 = render(
          <CheckoutHarness onReady={(next) => (tabAReloadApi = next)} />,
        );
        await waitForBoundCashier(() => tabAReloadApi);
        openCheckoutWithItems(tabAReloadApi, [{ product: COKE, quantity: 3 }]);
        const tabARecovery2 = await screen.findByTestId("checkout-recovery");
        await waitFor(() =>
          expect(tabARecovery2).toHaveAttribute("data-recovery-confirmation", "required"),
        );
        expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
        expect(backend.recordedSales.size).toBe(2);

        // Once the cashier EXPLICITLY acknowledges "Sell as a separate sale", the hold clears and
        // an intentional repeat purchase of Coke x 3 creates sale #3 cleanly!
        await user.click(screen.getByTestId("checkout-recovery-sell-separately"));
        await waitFor(() => expect(screen.queryByTestId("checkout-recovery")).toBeNull());
        await fillCashTender(user, "200");
        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
        await user.click(screen.getByTestId("checkout-confirm"));
        await waitFor(() =>
          expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull(),
        );
        expect(backend.recordedSales.size).toBe(3);

        const finalProbe = new CheckoutRecoveryJournal({ tabId: "probe-final", locks: null });
        expect(await finalProbe.listAttempts(SCOPE_A)).toEqual([]);
        finalProbe.close();
        tabAMount2.unmount();
      } finally {
        Object.defineProperty(navigator, "locks", {
          value: originalLocks,
          configurable: true,
        });
      }
    },
  );

  it("retains unresolved awaiting_decision holds past 24h without silent TTL deletion and without mutating updatedAt on passive reads", async () => {
    let clock = 1_700_000_000_000;
    const journal = new CheckoutRecoveryJournal({
      tabId: "ttl-tab",
      locks: null,
      now: () => clock,
    });
    await journal.claim(
      SCOPE_A,
      {
        shiftId: SHIFT_1,
        amountToPay: 75,
        lineCount: 1,
        paymentMethod: "Cash",
        cartFingerprint: "fp-ttl",
      },
      "11111111-2222-4333-8444-555555555555",
    );
    await journal.markAwaitingDecision("11111111-2222-4333-8444-555555555555", SCOPE_A, {
      owned: true,
    });
    const initialHolds = await journal.listDecisionHolds(SCOPE_A);
    expect(initialHolds).toHaveLength(1);
    const initialUpdatedAt = initialHolds[0]!.updatedAt;

    // Advance past 24h + 1s: unresolved hold MUST remain durable and passive reads MUST NOT advance updatedAt
    clock += 24 * 60 * 60 * 1000 + 1_000;
    const afterHolds = await journal.listDecisionHolds(SCOPE_A);
    expect(afterHolds).toHaveLength(1);
    expect(afterHolds[0]!.updatedAt).toBe(initialUpdatedAt);
    expect(await journal.listAttempts(SCOPE_A)).toHaveLength(1);
    journal.close();
  });

  it("customer, discount, price override and quotation changes after definitive rejection complete cleanly on HTTP 201 without false holds", async () => {
    const user = userEvent.setup();
    const cust1 = "77777777-7777-4777-8777-777777777771";
    const cust2 = "77777777-7777-4777-8777-777777777772";
    const quot1 = "66666666-6666-4666-8666-666666666661";
    const backend = createBackendHarness({
      userId: USER_A,
      username: "owner",
      displayName: "Store Owner",
      organizationId: ORG_ID,
      branchId: BRANCH_1,
      accessToken: "token-owner-1",
      roleCode: "Owner",
    });
    vi.stubGlobal("fetch", backend.fetchImpl);

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);

    act(() => {
      api.cart.clear();
      writePendingQuotationConvert({
        userId: USER_A,
        organizationId: ORG_ID,
        branchId: BRANCH_1,
        quotationId: quot1,
        customerId: cust1,
        customerDisplayName: "Ana Santos",
        lines: [{ productId: COKE_ID, quantity: 2, unitPrice: 25, name: "Coke" }],
      });
      api.cart.addProduct(COKE, 2);
      api.cart.setLinePriceOverride(`${COKE_ID}::base`, {
        requestedUnitPrice: 22,
        reason: "Promo tier 1",
        expectedBaselineUnitPrice: 25,
      });
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");

    // Apply 20% discount + select Ana Santos
    const discountToggle = screen.queryByTestId("checkout-discount-collapse-toggle");
    if (discountToggle && !screen.queryByTestId("checkout-discount-value")) {
      await user.click(discountToggle);
    }
    await user.type(await screen.findByTestId("checkout-discount-value"), "20");
    await user.type(screen.getByTestId("checkout-discount-reason"), "Initial courtesy");
    await user.click(screen.getByTestId("checkout-discount-add"));

    // Ana Santos is pre-selected by the pending quotation conversion; fill tender and submit!
    await fillCashTender(user, "100");

    // Reject submission #1 definitively (422 quotation/discount policy error)
    let rejectOnce = true;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      if (rejectOnce) {
        rejectOnce = false;
        return backend.jsonResponse(422, {
          title: "Validation failed",
          errorCode: "pos.sale.validation_failed",
          detail: "Quotation or discount terms were rejected.",
        });
      }
      return defaultHandle();
    });

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await screen.findByTestId("checkout-error");
    expect(backend.recordedSales.size).toBe(0);
    expect(backend.postCalls[0]?.quotationId).toBe(quot1);
    expect(backend.postCalls[0]?.customerId).toBe(cust1);

    // Mutate quotation, price override, discount, AND customer on the SAME cart!
    clearPendingQuotationConvert();
    act(() => {
      api.navigate("/sell");
    });
    await screen.findByTestId("sell-page");
    act(() => {
      api.cart.setLinePriceOverride(`${COKE_ID}::base`, {
        requestedUnitPrice: 24,
        reason: "Adjusted override",
        expectedBaselineUnitPrice: 25,
      });
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");

    const discountToggle2 = screen.queryByTestId("checkout-discount-collapse-toggle");
    if (discountToggle2 && !screen.queryByTestId("checkout-discount-value")) {
      await user.click(discountToggle2);
    }
    await user.type(await screen.findByTestId("checkout-discount-value"), "10");
    await user.type(screen.getByTestId("checkout-discount-reason"), "Revised 10% courtesy");
    await user.click(screen.getByTestId("checkout-discount-add"));

    const clearCustBtn = screen.queryByTestId("checkout-customer-clear");
    if (clearCustBtn) {
      await user.click(clearCustBtn);
    }
    const custToggle2 = screen.queryByTestId("checkout-optional-customer-collapse-toggle");
    if (custToggle2 && !screen.queryByTestId(`checkout-customer-${cust2}`)) {
      await user.click(custToggle2);
    }
    await user.click(await screen.findByTestId(`checkout-customer-${cust2}`));
    await fillCashTender(user, "100");

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));

    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(screen.queryByTestId("checkout-recovery")).toBeNull();
    expect(backend.recordedSales.size).toBe(1);
    expect(backend.postCalls[1]?.quotationId).toBeNull();
    expect(backend.postCalls[1]?.customerId).toBe(cust2);
    expect(backend.postCalls[1]?.discounts).toHaveLength(1);
    expect(backend.postCalls[1]?.priceOverrides).toHaveLength(1);
    expect(readPendingQuotationConvert()).toBeNull();
  });

  it("Manual GCash and eligible Utang credit checkout finish cleanly and reconcile lost responses with exact single sale", async () => {
    const user = userEvent.setup();
    const cust1 = "77777777-7777-4777-8777-777777777771";
    const backend = createBackendHarness({
      userId: USER_A,
      username: "owner",
      displayName: "Store Owner",
      organizationId: ORG_ID,
      branchId: BRANCH_1,
      accessToken: "token-owner-1",
      roleCode: "Owner",
    });
    vi.stubGlobal("fetch", backend.fetchImpl);

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await waitForBoundCashier(() => api);

    // 1. Manual GCash with lost HTTP response -> reconciles via GET /sales/:id without duplicate!
    openCheckoutWithItems(api, [{ product: COKE, quantity: 1 }]);
    await screen.findByTestId("checkout-cash-page");
    const payToggle1 = screen.queryByTestId("checkout-payment-collapse-toggle");
    if (payToggle1 && !screen.queryByTestId("checkout-pay-gcash")) {
      await user.click(payToggle1);
    }
    await user.click(await screen.findByTestId("checkout-pay-gcash"));
    await user.type(await screen.findByTestId("checkout-gcash-reference"), "GC-998877");

    let dropOnce = true;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      const created = defaultHandle();
      expect(created.status).toBe(201);
      if (dropOnce) {
        dropOnce = false;
        throw new TypeError("Failed to fetch");
      }
      return created;
    });

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.size).toBe(1);
    expect(backend.postCalls[0]?.paymentMethod).toBe("ManualGCash");
    expect(backend.postCalls[0]?.gCashReference).toBe("GC-998877");

    // 2. Eligible Utang credit sale with lost HTTP response -> reconciles via GET /sales/:id!
    openCheckoutWithItems(api, [{ product: CHIPS, quantity: 2 }]);
    await screen.findByTestId("checkout-cash-page");
    const payToggle2 = screen.queryByTestId("checkout-payment-collapse-toggle");
    if (payToggle2 && !screen.queryByTestId("checkout-pay-utang")) {
      await user.click(payToggle2);
    }
    await user.click(await screen.findByTestId("checkout-pay-utang"));
    await user.click(await screen.findByTestId(`checkout-customer-${cust1}`));
    await screen.findByTestId("checkout-utang-credit-summary");

    dropOnce = true;
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.queryByTestId("transaction-summary-page")).not.toBeNull());
    expect(backend.recordedSales.size).toBe(2);
    expect(backend.postCalls[1]?.paymentMethod).toBe("Utang");
    expect(backend.postCalls[1]?.customerId).toBe(cust1);
  });
});
