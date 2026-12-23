import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { clearPosAccessToken, getPosAccessToken } from "@/api/platform/pos-access-token";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import {
  consumePendingQuotationSeed,
  PENDING_QUOTATION_CONVERT_KEY,
  readPendingQuotationConvert,
  writePendingQuotationConvert,
} from "@/api/pos/pos-quotations-client";
import type { PosSaleDto } from "@/api/pos/pos-sales-client";
import { SessionCartLifecycle } from "@/cart/SessionCartLifecycle";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";
import { CheckoutCashPage } from "@/features/checkout/CheckoutCashPage";
import {
  CHECKOUT_DECISION_HOLD_TTL_MS,
  CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE,
  CheckoutRecoveryJournal,
  resetCheckoutRecoveryJournalForTests,
  type CheckoutAttemptScope,
} from "@/features/checkout/checkout-recovery-journal";
import { ShiftContextProvider } from "@/features/shifts/ShiftContextProvider";
import { SellingModeLifecycle } from "@/selling/SellingModeLifecycle";
import { SellingModeProvider } from "@/selling/SellingModeProvider";
import { SessionProvider, useSession } from "@/session/SessionProvider";
import { resetAuthenticationLostLatch } from "@/session/session-expiry";
import { WorkspaceProvider, useWorkspace } from "@/workspace/WorkspaceProvider";

const ORG_1 = "11111111-1111-4111-8111-111111111111";
const ORG_2 = "22222222-2222-4222-8222-222222222222";
const BRANCH_1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const BRANCH_2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const BRANCH_ORG2 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const OWNER_ID = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const CASHIER_B = "cccccccc-cccc-4ccc-8ccc-ccccccccccc2";
const SHIFT_ORG1_B1 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd1";
const SHIFT_ORG1_B2 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd2";
const SHIFT_ORG2_B1 = "dddddddd-dddd-4ddd-8ddd-ddddddddddd3";
const REGISTER_1 = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1";
const DEVICE_ID = "ffffffff-ffff-4fff-8fff-fffffffffff1";
const INSTALL_KEY = "exits.pos-client.installation-device-id.v1";
const INSTALL_ID = "99999999-9999-4999-8999-999999999999";

const COKE_ID = "10000000-0000-4000-8000-000000000001";
const CHIPS_ID = "10000000-0000-4000-8000-000000000002";
const RICE_ID = "10000000-0000-4000-8000-000000000003";
const BETA_COFFEE_ID = "20000000-0000-4000-8000-000000000001";

const SCOPE_ORG1_B1: CheckoutAttemptScope = {
  userId: OWNER_ID,
  organizationId: ORG_1,
  branchId: BRANCH_1,
};

function makeProduct(id: string, orgId: string, name: string, price: number): PosCatalogProductDto {
  return {
    productId: id,
    organizationId: orgId,
    name,
    unitOfMeasure: "pc",
    sellingMode: "PerItem",
    sellingPrice: price,
    status: "Active",
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-01T00:00:00Z",
  };
}

const COKE = makeProduct(COKE_ID, ORG_1, "Alpha Coke", 25);
const CHIPS = makeProduct(CHIPS_ID, ORG_1, "Alpha Chips", 15);
const RICE = makeProduct(RICE_ID, ORG_1, "Alpha Rice", 30);
const BETA_COFFEE = makeProduct(BETA_COFFEE_ID, ORG_2, "Beta Coffee", 40);

function canonicalM31Json(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalM31Json).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined && v !== null)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalM31Json(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function createB615Harness(options?: { gcashRequireReference?: boolean }) {
  let tokenSeq = 1;
  let activeUser: {
    userId: string;
    username: string;
    displayName: string;
    organizationId: string;
    branchId: string;
    roleCode: string;
  } | null = {
    userId: OWNER_ID,
    username: "owner",
    displayName: "Multi-Org Owner",
    organizationId: ORG_1,
    branchId: BRANCH_1,
    roleCode: "Owner",
  };

  let onAuthMe: (() => Promise<Response | null>) | null = null;
  let onPostSale:
    | ((ctx: {
        saleId: string;
        orgId: string;
        branchId: string;
        body: Record<string, unknown>;
        headers: Headers;
        defaultHandle: () => Response;
      }) => Promise<Response>)
    | null = null;
  let onGetSale: ((saleId: string, orgId: string) => Promise<Response | null>) | null = null;

  const recordedByOrgAndSale = new Map<
    string,
    {
      saleId: string;
      orgId: string;
      branchId: string;
      idempotencyKey: string | null;
      clientPayloadHash: string | null;
      m31ServerHash: string;
      dto: PosSaleDto;
    }
  >();

  const postCalls: Array<{
    saleId: string;
    orgId: string;
    branchId: string;
    authHeader: string | null;
    idempotencyKey: string | null;
    clientPayloadHash: string | null;
    m31ServerHash: string;
    quotationId: string | null;
    customerId: string | null;
    gCashReference: string | null;
    paymentMethod: string;
    lines: Array<{ productId: string; quantity: number }>;
  }> = [];

  const jsonResponse = (status: number, body: unknown, extraHeaders?: Record<string, string>) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json", ...extraHeaders },
    });

  function shiftIdFor(orgId: string, branchId: string): string {
    if (orgId === ORG_2) return SHIFT_ORG2_B1;
    return branchId === BRANCH_2 ? SHIFT_ORG1_B2 : SHIFT_ORG1_B1;
  }

  function unitPriceOf(productId: string): number {
    if (productId === COKE_ID) return 25;
    if (productId === CHIPS_ID) return 15;
    if (productId === BETA_COFFEE_ID) return 40;
    return 30;
  }

  function nameOf(productId: string): string {
    if (productId === COKE_ID) return "Alpha Coke";
    if (productId === CHIPS_ID) return "Alpha Chips";
    if (productId === BETA_COFFEE_ID) return "Beta Coffee";
    return "Alpha Rice";
  }

  function buildSaleDto(
    saleId: string,
    orgId: string,
    branchId: string,
    lines: Array<{ productId: string; quantity: number }>,
    paymentMethod = "Cash",
    amountTendered = 100,
    shiftId = SHIFT_ORG1_B1,
    extras: { customerId?: string | null; gCashReference?: string | null } = {},
  ): PosSaleDto {
    const mapped = lines.map((line, idx) => {
      const unitPrice = unitPriceOf(line.productId);
      const total = unitPrice * line.quantity;
      return {
        saleLineId: `99999999-9999-4999-8999-${String(idx + 1).padStart(12, "0")}`,
        lineNumber: idx + 1,
        productId: line.productId,
        sku: null,
        name: nameOf(line.productId),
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
    const total = mapped.reduce((sum, l) => sum + l.lineTotal, 0);
    return {
      saleId,
      organizationId: orgId,
      branchId,
      saleNumber: `S-${saleId.slice(0, 4).toUpperCase()}`,
      status: "Completed",
      paymentMethod,
      customerId: extras.customerId ?? null,
      subtotal: total,
      discountTotal: 0,
      taxAmount: 0,
      total,
      amountTendered: paymentMethod === "Cash" ? Math.max(amountTendered, total) : null,
      changeAmount: paymentMethod === "Cash" ? Math.max(amountTendered - total, 0) : null,
      gCashReference: paymentMethod === "ManualGCash" ? (extras.gCashReference ?? null) : null,
      recordedAtUtc: "2026-12-23T05:00:00Z",
      updatedAtUtc: "2026-12-23T05:00:00Z",
      recordedBy: activeUser?.userId ?? OWNER_ID,
      shiftId,
      shiftNumber: "SH-1001",
      documentKind: "TransactionSummary",
      lines: mapped,
    } as unknown as PosSaleDto;
  }

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(rawUrl, "http://localhost");
    const pathname = url.pathname.replace(/\/$/, "");
    const method = (init?.method ?? "GET").toUpperCase();
    const headers = new Headers(init?.headers);

    if (pathname.endsWith("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-b615" });
    }
    if (pathname.endsWith("/api/v1/platform/auth/me") && method === "GET") {
      if (onAuthMe) {
        const custom = await onAuthMe();
        if (custom) return custom;
      }
      if (!activeUser) return jsonResponse(401, {});
      return jsonResponse(200, {
        sessionId: "22222222-2222-4222-8222-222222222222",
        userId: activeUser.userId,
        username: activeUser.username,
        displayName: activeUser.displayName,
        email: `${activeUser.username}@exits.test`,
        accountClass: "Organization",
        homeOrganizationId: activeUser.roleCode === "Owner" ? null : activeUser.organizationId,
        organizationContextLocked: activeUser.roleCode !== "Owner",
      });
    }
    if (pathname.endsWith("/api/v1/platform/auth/login") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as { usernameOrEmail?: string };
      const login = body.usernameOrEmail ?? "owner";
      tokenSeq += 1;
      activeUser =
        login === "cashier2"
          ? {
              userId: CASHIER_B,
              username: "cashier2",
              displayName: "Cashier Two",
              organizationId: ORG_1,
              branchId: BRANCH_1,
              roleCode: "Cashier",
            }
          : {
              userId: OWNER_ID,
              username: "owner",
              displayName: "Multi-Org Owner",
              organizationId: ORG_1,
              branchId: BRANCH_1,
              roleCode: "Owner",
            };
      return jsonResponse(200, {
        sessionId: `22222222-2222-4222-8222-${String(tokenSeq).padStart(12, "0")}`,
        userId: activeUser.userId,
        username: activeUser.username,
        displayName: activeUser.displayName,
        email: `${activeUser.username}@exits.test`,
        accountClass: "Organization",
        homeOrganizationId: activeUser.roleCode === "Owner" ? null : activeUser.organizationId,
        organizationContextLocked: activeUser.roleCode !== "Owner",
      });
    }
    if (pathname.endsWith("/api/v1/platform/auth/logout") && method === "POST") {
      activeUser = null;
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith("/api/v1/platform/auth/organizations") && method === "GET") {
      return jsonResponse(200, [
        { organizationId: ORG_1, displayName: "Store Alpha", slug: "store-alpha", membershipRole: "OrganizationOwner" },
        { organizationId: ORG_2, displayName: "Store Beta", slug: "store-beta", membershipRole: "OrganizationOwner" },
      ]);
    }
    if (pathname.endsWith(`/organizations/${ORG_1}/branches`) && method === "GET") {
      return jsonResponse(200, [
        { id: BRANCH_1, organizationId: ORG_1, code: "MAIN", name: "Alpha Main", isPrimary: true, status: "Active" },
        { id: BRANCH_2, organizationId: ORG_1, code: "ANNEX", name: "Alpha Annex", isPrimary: false, status: "Active" },
      ]);
    }
    if (pathname.endsWith(`/organizations/${ORG_2}/branches`) && method === "GET") {
      return jsonResponse(200, [
        { id: BRANCH_ORG2, organizationId: ORG_2, code: "BETA", name: "Beta Main", isPrimary: true, status: "Active" },
      ]);
    }
    if (pathname.endsWith("/api/v1/platform/auth/organization-context") && method === "PUT") {
      const body = JSON.parse(String(init?.body ?? "{}")) as { organizationId?: string };
      if (activeUser && body.organizationId) {
        activeUser = { ...activeUser, organizationId: body.organizationId };
      }
      return new Response(null, { status: 204 });
    }
    if (/\/organizations\/[^/]+\/branch-context$/.test(pathname) && method === "PUT") {
      const body = JSON.parse(String(init?.body ?? "{}")) as { branchId?: string };
      if (activeUser && body.branchId) {
        activeUser = { ...activeUser, branchId: body.branchId };
      }
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith("/api/v1/platform/auth/token") && method === "POST") {
      if (!activeUser) return jsonResponse(401, {});
      const body = JSON.parse(String(init?.body ?? "{}")) as { organizationId?: string };
      const orgId = body.organizationId ?? activeUser.organizationId;
      tokenSeq += 1;
      return jsonResponse(200, {
        accessToken: `token-${activeUser.username}-${orgId.slice(0, 4)}-${tokenSeq}`,
        productAccessAllowed: true,
        mappedPosRoleCode: activeUser.roleCode,
        productLocalRoleCode: activeUser.roleCode,
        organizationManagementAuthority: activeUser.roleCode === "Owner",
        membershipRole: activeUser.roleCode === "Owner" ? "OrganizationOwner" : null,
      });
    }
    if (/\/organizations\/[^/]+\/pos-devices\/authorize$/.test(pathname) && method === "POST") {
      return jsonResponse(200, {
        posDeviceId: DEVICE_ID,
        branchId: activeUser?.branchId ?? BRANCH_1,
        installationDeviceId: INSTALL_ID,
      });
    }
    if (/\/organizations\/[^/]+\/(members|notifications)$/.test(pathname) && method === "GET") {
      return jsonResponse(200, { items: [], totalCount: 0 });
    }

    const reqOrgId = headers.get("x-pos-organization-id") ?? activeUser?.organizationId ?? ORG_1;
    const reqBranchId = headers.get("x-pos-branch-id") ?? activeUser?.branchId ?? BRANCH_1;

    if (pathname.endsWith("/api/v1/pos/runtime/device-authorization") && method === "GET") {
      return jsonResponse(200, { enforcementEnabled: false });
    }
    if (pathname.endsWith("/api/v1/pos/operational-branch") && method === "PUT") {
      return jsonResponse(200, {
        organizationId: reqOrgId,
        branchId: reqBranchId,
        name: "Branch",
        deviceMatchesSelectedBranch: true,
        deviceBoundBranchId: reqBranchId,
        openCashierShiftPresent: true,
      });
    }
    if (pathname.endsWith("/api/v1/pos/cashier-shifts/current") && method === "GET") {
      return jsonResponse(200, {
        shiftId: shiftIdFor(reqOrgId, reqBranchId),
        organizationId: reqOrgId,
        shiftNumber: "SH-1001",
        status: "Open",
        actorId: activeUser?.userId ?? OWNER_ID,
        registerId: REGISTER_1,
        registerCode: "REG-1",
        registerName: "Counter 1",
        businessDate: "2026-12-23",
        openingCashAmount: 500,
        openingCashCounted: true,
        effectiveCashCountMode: "Optional",
        openedAtUtc: "2026-12-23T01:00:00Z",
        openedBy: activeUser?.userId ?? OWNER_ID,
        createdAtUtc: "2026-12-23T01:00:00Z",
        updatedAtUtc: "2026-12-23T01:00:00Z",
      });
    }
    if (pathname.endsWith("/api/v1/pos/payment-methods/checkout") && method === "GET") {
      return jsonResponse(200, { methods: ["Cash", "ManualGCash", "Utang"] });
    }
    if (pathname.endsWith("/api/v1/pos/payment-methods") && method === "GET") {
      return jsonResponse(200, [
        {
          methodCode: "ManualGCash",
          requiredCapability: "CreateSale",
          integrationMode: "Manual",
          settlementMode: "Immediate",
          availability: "Available",
          entitled: true,
          isEnabled: true,
          isCheckoutEligible: true,
          comingSoon: false,
          displayName: "GCash",
          requireReference: options?.gcashRequireReference ?? true,
          branchScope: "AllBranches",
          selectedBranchIds: [],
          canConfigure: true,
        },
      ]);
    }
    if (pathname.includes("/api/v1/pos/customers") && method === "GET") {
      return jsonResponse(200, { items: [], totalCount: 0, page: 1, pageSize: 20 });
    }
    if (pathname.endsWith("/api/v1/pos/sales/quote") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        lines: Array<{ productId: string; quantity: number }>;
      };
      if (reqOrgId === ORG_2 && (body.lines ?? []).some((l) => l.productId !== BETA_COFFEE_ID)) {
        return jsonResponse(404, {
          title: "Product not found",
          errorCode: "pos.product.not_found",
          detail: "One or more products do not belong to Store Beta.",
        });
      }
      const dto = buildSaleDto("00000000-0000-4000-8000-000000000000", reqOrgId, reqBranchId, body.lines ?? []);
      return jsonResponse(200, {
        grossSubtotal: dto.total,
        lineDiscountTotal: 0,
        saleDiscountTotal: 0,
        discountTotal: 0,
        subtotal: dto.total,
        taxAmount: 0,
        total: dto.total,
        lines: dto.lines,
        discounts: [],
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
        lines: Array<{ productId: string; quantity: number }>;
      };
      const idempotencyKey = headers.get("idempotency-key");
      const clientPayloadHash = headers.get("x-pos-payload-hash");
      const m31ServerHash = `v2:${clientPayloadHash ?? ""}|POST|/api/v1/pos/sales|${reqBranchId}|${canonicalM31Json(body)}`;

      postCalls.push({
        saleId: body.saleId,
        orgId: reqOrgId,
        branchId: reqBranchId,
        authHeader: headers.get("authorization"),
        idempotencyKey,
        clientPayloadHash,
        m31ServerHash,
        quotationId: body.quotationId ?? null,
        customerId: body.customerId ?? null,
        gCashReference: body.gCashReference ?? null,
        paymentMethod: body.paymentMethod ?? "Cash",
        lines: body.lines,
      });

      const defaultHandle = (): Response => {
        if (Boolean(idempotencyKey) !== Boolean(clientPayloadHash)) {
          return jsonResponse(400, {
            title: "Invalid idempotency headers",
            errorCode: "pos.idempotency.invalid_headers",
          });
        }
        const compositeKey = `${reqOrgId}:${body.saleId}`;
        const existing = recordedByOrgAndSale.get(compositeKey);
        if (existing) {
          if (existing.m31ServerHash !== m31ServerHash) {
            return jsonResponse(409, {
              isReplay: false,
              isConflict: true,
              outcomeCode: "conflict_payload_mismatch",
              serverReference: body.saleId,
              outcomeBodyJson: null,
            });
          }
          return jsonResponse(200, existing.dto);
        }
        const dto = buildSaleDto(
          body.saleId,
          reqOrgId,
          reqBranchId,
          body.lines,
          body.paymentMethod ?? "Cash",
          body.amountTendered ?? 100,
          body.shiftId,
          { customerId: body.customerId ?? null, gCashReference: body.gCashReference ?? null },
        );
        recordedByOrgAndSale.set(compositeKey, {
          saleId: body.saleId,
          orgId: reqOrgId,
          branchId: reqBranchId,
          idempotencyKey,
          clientPayloadHash,
          m31ServerHash,
          dto,
        });
        return jsonResponse(201, dto);
      };

      if (onPostSale) {
        return onPostSale({
          saleId: body.saleId,
          orgId: reqOrgId,
          branchId: reqBranchId,
          body,
          headers,
          defaultHandle,
        });
      }
      return defaultHandle();
    }
    if (/\/api\/v1\/pos\/sales\/[0-9a-f-]+$/i.test(pathname) && method === "GET") {
      const saleId = pathname.split("/").pop() ?? "";
      if (onGetSale) {
        const custom = await onGetSale(saleId, reqOrgId);
        if (custom) return custom;
      }
      const existing = recordedByOrgAndSale.get(`${reqOrgId}:${saleId}`);
      return existing
        ? jsonResponse(200, existing.dto)
        : jsonResponse(404, { title: "Not found", errorCode: "pos.sale.not_found" });
    }
    return jsonResponse(200, {});
  };

  return {
    fetchImpl,
    recordedByOrgAndSale,
    postCalls,
    setOnAuthMe: (fn: typeof onAuthMe) => {
      onAuthMe = fn;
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

function CheckoutHarness({
  onReady,
  children,
}: {
  onReady: (api: ControllerApi) => void;
  children?: ReactNode;
}) {
  return (
    <AppProviders>
      <MemoryRouter initialEntries={["/sell"]}>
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
                    <Route path="/workspace" element={<div data-testid="workspace-page">Workspace</div>} />
                    <Route path="/sign-in" element={<div data-testid="sign-in-page">Sign in</div>} />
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

async function bindOrgBranch(getApi: () => ControllerApi, organizationId: string, branchId: string) {
  await waitFor(() => expect(getApi()?.session.status).toBe("authenticated"));
  await act(async () => {
    await getApi().workspace.bindDestination({
      experience: "start_selling",
      organizationId,
      organizationDisplayName: organizationId === ORG_2 ? "Store Beta" : "Store Alpha",
      branchId,
      branchName: "Main Branch",
      route: "/sell",
      labelKey: "experience.startSelling",
    });
  });
  await waitFor(() => expect(getApi().workspace.boundWorkspace?.organizationId).toBe(organizationId));
  await waitFor(() => expect(getApi().workspace.boundWorkspace?.branchId).toBe(branchId));
  await waitFor(() => expect(getPosAccessToken()).toBeTruthy());
}

async function fillCashTender(user: ReturnType<typeof userEvent.setup>, amount = "100") {
  const input = await screen.findByTestId("checkout-cash-received");
  await user.clear(input);
  await user.type(input, amount);
}

beforeEach(() => {
  resetCheckoutRecoveryJournalForTests(null);
  globalThis.indexedDB = new IDBFactory();
  window.localStorage.setItem(INSTALL_KEY, INSTALL_ID);
  window.sessionStorage.clear();
  clearPosAccessToken();
  resetAuthenticationLostLatch();
});

afterEach(() => {
  cleanup();
  resetCheckoutRecoveryJournalForTests(null);
  vi.restoreAllMocks();
  window.sessionStorage.clear();
  clearPosAccessToken();
  resetAuthenticationLostLatch();
});

describe("B6.1.5 — Frontend Security & Checkout Acceptance Remediation", () => {
  it("DEF-B614-01: scopes quotation conversion to user/org/branch/cart, omits customer PII from sessionStorage, clears on cart clear / customer clear / sign-out / non-convertible error, and never wedges subsequent checkouts", async () => {
    const quot1 = "88888888-8888-4888-8888-888888888881";
    const quot2 = "88888888-8888-4888-8888-888888888882";
    const cust1 = "77777777-7777-4777-8777-777777777771";
    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    // 1. Write pending quotation conversion and verify raw sessionStorage never contains customer PII
    writePendingQuotationConvert({
      userId: OWNER_ID,
      organizationId: ORG_1,
      branchId: BRANCH_1,
      quotationId: quot1,
      customerId: cust1,
      customerDisplayName: "Ana Santos (Secret VIP)",
      lines: [{ productId: COKE_ID, quantity: 2, unitPrice: 25, name: "Alpha Coke" }],
    } as Parameters<typeof writePendingQuotationConvert>[0]);

    const rawSession = window.sessionStorage.getItem(PENDING_QUOTATION_CONVERT_KEY) ?? "";
    expect(rawSession).not.toContain("Ana Santos");
    expect(rawSession).not.toContain("Secret VIP");

    // 2. Clearing the cart MUST clear quotation conversion so a subsequent Walk-in sale does NOT send quotationId
    act(() => {
      api.cart.addProduct(COKE, 2);
      api.cart.clear();
      api.cart.addProduct(CHIPS, 1);
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");
    expect(readPendingQuotationConvert()).toBeNull();
    expect(screen.queryByTestId("checkout-customer-selected")).toBeNull();

    // 3. Seed another quotation, sign out, sign in as Cashier 2 -> zero leaked PII or quotationId!
    act(() => {
      api.navigate("/sell");
    });
    writePendingQuotationConvert({
      userId: OWNER_ID,
      organizationId: ORG_1,
      branchId: BRANCH_1,
      quotationId: quot2,
      customerId: cust1,
      customerDisplayName: "Ana Santos (Secret VIP)",
      lines: [{ productId: COKE_ID, quantity: 2, unitPrice: 25, name: "Alpha Coke" }],
    } as Parameters<typeof writePendingQuotationConvert>[0]);

    await act(async () => {
      await api.session.signOut();
    });
    expect(readPendingQuotationConvert()).toBeNull();

    await act(async () => {
      await api.session.signIn("cashier2", "secret");
    });
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    act(() => {
      api.cart.addProduct(RICE, 1);
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");
    expect(screen.queryByTestId("checkout-customer-selected")).toBeNull();
    await fillCashTender(user, "100");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
    expect(backend.postCalls[0]!.quotationId).toBeNull();
  });

  it("DEF-B614-02: isolates cart, customer and quotation across multi-org and multi-branch switches so late origin responses never leak items into destination workspaces or permit duplicate branch sales", async () => {
    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    act(() => {
      api.cart.addProduct(COKE, 2);
      api.navigate("/sell/checkout");
    });
    await fillCashTender(user, "100");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    let resolveInFlightPost!: () => void;
    let postDispatched = false;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      postDispatched = true;
      const committed = defaultHandle();
      return new Promise<Response>((res) => {
        resolveInFlightPost = () => res(committed);
      });
    });

    const confirmPromise = user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(postDispatched).toBe(true));

    // Switch workspace to ORG_2 / BRANCH_ORG2 while ORG_1's POST is in flight
    await act(async () => {
      api.workspace.clearBoundWorkspace();
      api.navigate("/workspace");
    });
    await bindOrgBranch(() => api, ORG_2, BRANCH_ORG2);

    // ORG_2 starts with an empty cart, and adding a destination item (BETA_COFFEE) is untouched by ORG_1's late response
    expect(api.cart.lines).toEqual([]);
    act(() => {
      api.cart.addProduct(BETA_COFFEE, 1);
    });

    backend.setOnPostSale(null);
    await act(async () => {
      resolveInFlightPost();
      await confirmPromise;
    });

    expect(api.workspace.boundWorkspace?.organizationId).toBe(ORG_2);
    expect(api.cart.lines.map((l) => ({ id: l.productId, qty: l.quantity }))).toEqual([
      { id: BETA_COFFEE_ID, qty: 1 },
    ]);

    // Switching to ORG_1 / BRANCH_2 also starts with an empty cart (no leaked ORG_2 or BRANCH_1 items!)
    await bindOrgBranch(() => api, ORG_1, BRANCH_2);
    expect(api.cart.lines).toEqual([]);

    // Returning to ORG_1 / BRANCH_1 also has an empty cart, while rebuilding COKE x 2 IS protected by the hold!
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    expect(api.cart.lines).toEqual([]);
    act(() => {
      api.cart.addProduct(COKE, 2);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
    expect(backend.postCalls).toHaveLength(1);
  });

  it("DEF-B614-03a: prevents silent 24h expiration of unresolved confirmation holds and ensures passive reads do not extend updatedAt retention", async () => {
    let clockMs = Date.parse("2026-12-23T02:00:00.000Z");
    const journal1 = new CheckoutRecoveryJournal({
      tabId: "b615-ttl-1",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal1);

    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    let api!: ControllerApi;
    const view1 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await fillCashTender(user, "100");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    let dropOnce = true;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      const resp = defaultHandle();
      if (dropOnce) {
        dropOnce = false;
        throw new TypeError("Failed to fetch");
      }
      return resp;
    });
    let failGetOnce = true;
    backend.setOnGetSale(async () => {
      if (failGetOnce) {
        failGetOnce = false;
        return backend.jsonResponse(503, { title: "Unavailable" });
      }
      return null;
    });

    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown"),
    );
    view1.unmount();

    // First reload settles into awaiting_decision at t0
    const journal2 = new CheckoutRecoveryJournal({
      tabId: "b615-ttl-2",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal2);
    const view2 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    const [initialHold] = await journal2.listDecisionHolds(SCOPE_ORG1_B1);
    expect(initialHold).toBeDefined();
    view2.unmount();

    // Advance 10 minutes and perform a passive checkout read -> updatedAt and revision MUST NOT change!
    clockMs += 10 * 60 * 1000;
    const journal3 = new CheckoutRecoveryJournal({
      tabId: "b615-ttl-3",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal3);
    const view3 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(RICE, 1);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "recorded"),
    );
    const [afterPassiveHold] = await journal3.listDecisionHolds(SCOPE_ORG1_B1);
    expect(afterPassiveHold?.updatedAt).toBe(initialHold!.updatedAt);
    expect(afterPassiveHold?.revision).toBe(initialHold!.revision);
    view3.unmount();

    // Advance past 24h + 1s and rebuild CHIPS x 2 -> MUST STILL HOLD (never silently expire into duplicate sale)!
    clockMs += CHECKOUT_DECISION_HOLD_TTL_MS + 1_000;
    const journal4 = new CheckoutRecoveryJournal({
      tabId: "b615-ttl-4",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal4);
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
    expect(backend.recordedByOrgAndSale.size).toBe(1);
  });

  it("DEF-B614-03b: supports explicit informational dismissal without weakening multi-tab/reload confirmation, and fails safely when bounded decision-hold storage overflows", async () => {
    let clockMs = Date.parse("2026-12-23T03:00:00.000Z");
    const journal1 = new CheckoutRecoveryJournal({
      tabId: "b615-evict-1",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal1);

    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    let api!: ControllerApi;
    const view1 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await fillCashTender(user, "100");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

    let dropFirst = true;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      const resp = defaultHandle();
      if (dropFirst) {
        dropFirst = false;
        throw new TypeError("Failed to fetch");
      }
      return resp;
    });
    let failGetOnce = true;
    backend.setOnGetSale(async () => {
      if (failGetOnce) {
        failGetOnce = false;
        return backend.jsonResponse(503, { title: "Unavailable" });
      }
      return null;
    });
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-status", "unknown"),
    );
    view1.unmount();

    // Open unrelated RICE x 1 -> informational notice offers explicit Dismiss button!
    clockMs += 1_000;
    const journal2 = new CheckoutRecoveryJournal({
      tabId: "b615-evict-2",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal2);
    const view2 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(RICE, 1);
      api.navigate("/sell/checkout");
    });
    const dismissBtn = await screen.findByTestId("checkout-recovery-dismiss");
    await user.click(dismissBtn);
    await waitFor(() => expect(screen.queryByTestId("checkout-recovery")).toBeNull());
    view2.unmount();

    // Reloading with RICE x 1 stays clean (informational notice stays dismissed),
    // WHILE reloading with CHIPS x 2 STILL enforces confirmation="required"!
    const journal3 = new CheckoutRecoveryJournal({
      tabId: "b615-evict-3",
      now: () => clockMs,
      locks: null,
    });
    resetCheckoutRecoveryJournalForTests(journal3);
    const view3 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
    view3.unmount();

    // Force bounded-storage overflow (CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE additional holds) ->
    // storage stays bounded at <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE AND fails closed (confirmation="required"),
    // NEVER silently permitting an unwarned duplicate checkout!
    for (let i = 0; i < CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE; i += 1) {
      clockMs += 1_000;
      const syntheticSaleId = `55555555-5555-4555-8555-${String(i + 1).padStart(12, "0")}`;
      await backend.fetchImpl("http://localhost/pos-api/api/v1/pos/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Pos-Organization-Id": ORG_1,
          "X-Pos-Branch-Id": BRANCH_1,
          "Idempotency-Key": syntheticSaleId.replace(/-/g, ""),
          "X-Pos-Payload-Hash": `hash-${i}`,
        },
        body: JSON.stringify({
          saleId: syntheticSaleId,
          shiftId: SHIFT_ORG1_B1,
          paymentMethod: "Cash",
          amountTendered: 30,
          lines: [{ productId: RICE_ID, quantity: 1 }],
        }),
      });
      await journal3.claim(
        SCOPE_ORG1_B1,
        {
          shiftId: SHIFT_ORG1_B1,
          amountToPay: 30,
          lineCount: 1,
          paymentMethod: "Cash",
          cartFingerprint: `fp-${i}`,
        },
        syntheticSaleId,
        { exclusive: true },
      );
      await journal3.markAwaitingDecision(syntheticSaleId, SCOPE_ORG1_B1);
    }

    const boundedHolds = await journal3.listDecisionHolds(SCOPE_ORG1_B1);
    expect(boundedHolds.length).toBeLessThanOrEqual(CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE);

    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    act(() => {
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
  });

  it("DEF-B614-04: includes optional ManualGCash reference in checkout terms whenever transmitted and holds on 409 conflict_payload_mismatch instead of falsely auto-finishing", async () => {
    const backend = createB615Harness({ gcashRequireReference: false });
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    act(() => {
      api.cart.addProduct(CHIPS, 1);
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");

    const toggle = screen.getByTestId("checkout-payment-collapse-toggle");
    if (toggle.getAttribute("aria-expanded") === "false") {
      await user.click(toggle);
    }
    await user.click(await screen.findByTestId("checkout-pay-gcash"));
    await screen.findByText("Optional");
    const refInput = await screen.findByTestId("checkout-gcash-reference");
    await user.type(refInput, "GC-WRONG-111");

    let delayedCommit: (() => Response) | null = null;
    backend.setOnPostSale(async ({ defaultHandle }) => {
      if (!delayedCommit) {
        delayedCommit = defaultHandle;
        throw new TypeError("Failed to fetch");
      }
      return defaultHandle();
    });
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await screen.findByTestId("checkout-error");

    // Delayed POST #1 ("GC-WRONG-111") commits on backend while cashier updates reference to "GC-RIGHT-222"
    delayedCommit!();
    backend.setOnPostSale(null);

    await waitFor(() => expect(screen.getByTestId("checkout-gcash-reference")).not.toBeDisabled());
    const refInputAfter = screen.getByTestId("checkout-gcash-reference");
    await user.clear(refInputAfter);
    await user.type(refInputAfter, "GC-RIGHT-222");
    await user.click(screen.getByTestId("checkout-confirm"));

    // Server returned 409 conflict_payload_mismatch because "GC-WRONG-111" != "GC-RIGHT-222":
    // Checkout MUST NOT auto-finish to summary; it must hold with confirmation="required"!
    await waitFor(() =>
      expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
    );
    expect(screen.queryByTestId("transaction-summary-page")).toBeNull();
    expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
  });

  it("DEF-B614-05: guards SessionProvider.refreshSession against stale async responses after signOut or re-login", async () => {
    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);
    expect(api.session.status).toBe("authenticated");
    expect(api.session.session?.userId).toBe(OWNER_ID);

    // Hold /auth/me response for refreshSession while user signs out!
    let resolveStaleAuthMe!: () => void;
    let authMeIntercepted = false;
    backend.setOnAuthMe(async () => {
      authMeIntercepted = true;
      return new Promise<Response>((res) => {
        resolveStaleAuthMe = () =>
          res(
            backend.jsonResponse(200, {
              sessionId: "22222222-2222-4222-8222-222222222222",
              userId: OWNER_ID,
              username: "owner",
              displayName: "Multi-Org Owner",
              email: "owner@exits.test",
              accountClass: "Organization",
              homeOrganizationId: null,
              organizationContextLocked: false,
            }),
          );
      });
    });

    let refreshPromise!: Promise<unknown>;
    act(() => {
      refreshPromise = api.session.refreshSession();
    });
    await waitFor(() => expect(authMeIntercepted).toBe(true));

    // User signs out while refreshSession's /auth/me is still in flight
    backend.setOnAuthMe(null);
    await act(async () => {
      await api.session.signOut();
    });
    expect(api.session.status).toBe("unauthenticated");
    expect(api.session.session).toBeNull();

    // Now the stale /auth/me resolves with Owner's authenticated snapshot -> MUST be ignored!
    await act(async () => {
      resolveStaleAuthMe();
      await refreshPromise;
    });
    expect(api.session.status).toBe("unauthenticated");
    expect(api.session.session).toBeNull();

    // Also guard against stale refreshSession from Owner resolving AFTER Cashier 2 signed in!
    let resolveOwnerRefresh!: () => void;
    let ownerRefreshIntercepted = false;
    await act(async () => {
      await api.session.signIn("owner", "secret");
    });
    expect(api.session.session?.userId).toBe(OWNER_ID);

    backend.setOnAuthMe(async () => {
      ownerRefreshIntercepted = true;
      return new Promise<Response>((res) => {
        resolveOwnerRefresh = () =>
          res(
            backend.jsonResponse(200, {
              sessionId: "22222222-2222-4222-8222-222222222222",
              userId: OWNER_ID,
              username: "owner",
              displayName: "Multi-Org Owner",
              email: "owner@exits.test",
              accountClass: "Organization",
              homeOrganizationId: null,
              organizationContextLocked: false,
            }),
          );
      });
    });

    let secondRefresh!: Promise<unknown>;
    act(() => {
      secondRefresh = api.session.refreshSession();
    });
    await waitFor(() => expect(ownerRefreshIntercepted).toBe(true));

    backend.setOnAuthMe(null);
    await act(async () => {
      await api.session.signOut();
      await api.session.signIn("cashier2", "secret");
    });
    expect(api.session.session?.userId).toBe(CASHIER_B);

    await act(async () => {
      resolveOwnerRefresh();
      await secondRefresh;
    });
    expect(api.session.status).toBe("authenticated");
    expect(api.session.session?.userId).toBe(CASHIER_B);
  });

  it("DEF-B614-01b: enforces one-shot quotation seeding, purges legacy/foreign conversion payloads, disarms on checkout-customer-clear, and clears terminal pos.quotation.* rejections without wedging retry", async () => {
    const quotClear = "88888888-8888-4888-8888-888888888883";
    const quotDead = "88888888-8888-4888-8888-888888888884";
    const cust1 = "77777777-7777-4777-8777-777777777771";
    const backend = createB615Harness();
    vi.stubGlobal("fetch", backend.fetchImpl);
    const user = userEvent.setup();

    // Legacy v1 unscoped payload in sessionStorage is immediately purged on read
    window.sessionStorage.setItem(
      PENDING_QUOTATION_CONVERT_KEY,
      JSON.stringify({
        quotationId: quotClear,
        customerId: cust1,
        customerDisplayName: "Legacy PII Name",
        lines: [{ productId: COKE_ID, quantity: 1, unitPrice: 25 }],
      }),
    );
    expect(
      readPendingQuotationConvert({ userId: OWNER_ID, organizationId: ORG_1, branchId: BRANCH_1 }),
    ).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_QUOTATION_CONVERT_KEY)).toBeNull();

    // One-shot consumePendingQuotationSeed returns payload once and null on second call
    writePendingQuotationConvert({
      userId: OWNER_ID,
      organizationId: ORG_1,
      branchId: BRANCH_1,
      quotationId: quotClear,
      customerId: cust1,
      customerDisplayName: "Ana Santos",
      lines: [{ productId: COKE_ID, quantity: 2, unitPrice: 25 }],
    });
    const firstConsume = consumePendingQuotationSeed({
      userId: OWNER_ID,
      organizationId: ORG_1,
      branchId: BRANCH_1,
    });
    expect(firstConsume?.quotationId).toBe(quotClear);
    expect(
      consumePendingQuotationSeed({
        userId: OWNER_ID,
        organizationId: ORG_1,
        branchId: BRANCH_1,
      }),
    ).toBeNull();
    // Foreign branch read purges stored record immediately
    expect(
      readPendingQuotationConvert({
        userId: OWNER_ID,
        organizationId: ORG_1,
        branchId: BRANCH_2,
      }),
    ).toBeNull();
    expect(readPendingQuotationConvert()).toBeNull();

    let api!: ControllerApi;
    render(<CheckoutHarness onReady={(next) => (api = next)} />);
    await bindOrgBranch(() => api, ORG_1, BRANCH_1);

    // Case A: Clicking checkout-customer-clear disarms quotation conversion so Walk-in sale sends quotationId: null
    act(() => {
      writePendingQuotationConvert({
        userId: OWNER_ID,
        organizationId: ORG_1,
        branchId: BRANCH_1,
        quotationId: quotClear,
        customerId: cust1,
        customerDisplayName: "Ana Santos",
        lines: [{ productId: COKE_ID, quantity: 2, unitPrice: 25 }],
      });
      api.cart.addProduct(COKE, 2);
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");
    const clearBtns = await screen.findAllByTestId("checkout-customer-clear");
    await user.click(clearBtns[0]!);
    expect(readPendingQuotationConvert()).toBeNull();

    await fillCashTender(user, "100");
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
    expect(backend.postCalls[0]!.quotationId).toBeNull();
    expect(backend.postCalls[0]!.customerId).toBeNull();

    // Case B: Terminal 409 pos.quotation.not_convertible disarms dead quotationId so retry succeeds cleanly
    act(() => {
      api.navigate("/sell");
      writePendingQuotationConvert({
        userId: OWNER_ID,
        organizationId: ORG_1,
        branchId: BRANCH_1,
        quotationId: quotDead,
        customerId: cust1,
        customerDisplayName: "Ana Santos",
        lines: [{ productId: CHIPS_ID, quantity: 2, unitPrice: 15 }],
      });
      api.cart.addProduct(CHIPS, 2);
      api.navigate("/sell/checkout");
    });
    await screen.findByTestId("checkout-cash-page");
    await fillCashTender(user, "50");

    let rejectDeadQuotationOnce = true;
    backend.setOnPostSale(async ({ body, defaultHandle }) => {
      if (rejectDeadQuotationOnce && body.quotationId === quotDead) {
        rejectDeadQuotationOnce = false;
        return backend.jsonResponse(409, {
          title: "Quotation cannot be converted",
          errorCode: "pos.quotation.not_convertible",
          detail: "Only sent or accepted quotations can be converted to a sale.",
        });
      }
      return defaultHandle();
    });

    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await screen.findByTestId("checkout-error");
    expect(backend.postCalls[1]!.quotationId).toBe(quotDead);
    expect(readPendingQuotationConvert()).toBeNull();

    // Retry immediately succeeds with quotationId: null (not wedged!)
    await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
    await user.click(screen.getByTestId("checkout-confirm"));
    await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
    expect(backend.postCalls[2]!.quotationId).toBeNull();
    expect(backend.recordedByOrgAndSale.size).toBe(2);
  });
});
