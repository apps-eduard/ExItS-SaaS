import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { clearPosAccessToken } from "@/api/platform/pos-access-token";
import { PosApiError } from "@/api/pos/pos-http";
import type { PosCatalogProductDto } from "@/api/pos/pos-catalog-types";
import { PENDING_QUOTATION_CONVERT_KEY } from "@/api/pos/pos-quotations-client";
import {
  buildCheckoutSalePayload,
  type CheckoutPaymentMethod,
  type PosSaleDto,
} from "@/api/pos/pos-sales-client";
import { SessionCartLifecycle } from "@/cart/SessionCartLifecycle";
import { SessionCartProvider, useSessionCart } from "@/cart/SessionCartProvider";
import { CheckoutCashPage } from "@/features/checkout/CheckoutCashPage";
import { classifyCheckoutFailure } from "@/features/checkout/checkout-reconciliation";
import {
  CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE,
  CheckoutRecoveryJournal,
  resetCheckoutRecoveryJournalForTests,
  type CheckoutAttemptScope,
} from "@/features/checkout/checkout-recovery-journal";
import {
  checkoutTransactionIdentity,
  computeCheckoutTransactionFingerprint,
} from "@/features/checkout/checkout-transaction-identity";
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
const CUSTOMER_1 = "77777777-7777-4777-8777-777777777771";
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
const WATER_ID = "10000000-0000-4000-8000-000000000004";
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
const WATER = makeProduct(WATER_ID, ORG_1, "Alpha Water", 10);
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

const MANUAL_REF_METHODS = new Set<string>([
  "ManualGCash",
  "BankTransfer",
  "Check",
  "ManualMaya",
]);

function createB616Harness(options?: {
  requireReferenceByMethod?: Partial<Record<CheckoutPaymentMethod, boolean>>;
  mismatchStyle?: "idempotency_header" | "domain_sale_id";
}) {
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
    idempotencyKey: string | null;
    clientPayloadHash: string | null;
    m31ServerHash: string;
    customerId: string | null;
    gCashReference: string | null;
    hasGCashReferenceKey: boolean;
    amountTendered: number | null;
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
    if (productId === WATER_ID) return 10;
    if (productId === BETA_COFFEE_ID) return 40;
    return 30;
  }

  function nameOf(productId: string): string {
    if (productId === COKE_ID) return "Alpha Coke";
    if (productId === CHIPS_ID) return "Alpha Chips";
    if (productId === WATER_ID) return "Alpha Water";
    if (productId === BETA_COFFEE_ID) return "Beta Coffee";
    return "Alpha Rice";
  }

  function normalizeServerGCashRef(paymentMethod: string, raw: string | null | undefined): string | null {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed) {
      return null;
    }
    if (!MANUAL_REF_METHODS.has(paymentMethod)) {
      throw new Error(`InvalidSaleGCashReference for ${paymentMethod}`);
    }
    return trimmed;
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
    const normalizedRef = normalizeServerGCashRef(paymentMethod, extras.gCashReference);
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
      gCashReference: normalizedRef,
      checkSettlementStatus: paymentMethod === "Check" ? "Pending" : null,
      recordedAtUtc: "2026-12-23T05:00:00Z",
      updatedAtUtc: "2026-12-23T05:00:00Z",
      recordedBy: activeUser?.userId ?? OWNER_ID,
      shiftId,
      shiftNumber: "SH-1001",
      documentKind: "TransactionSummary",
      lines: mapped,
    } as unknown as PosSaleDto;
  }

  const requireRef = {
    ManualGCash: options?.requireReferenceByMethod?.ManualGCash ?? true,
    BankTransfer: options?.requireReferenceByMethod?.BankTransfer ?? true,
    Check: options?.requireReferenceByMethod?.Check ?? true,
    ManualMaya: options?.requireReferenceByMethod?.ManualMaya ?? false,
  };

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(rawUrl, "http://localhost");
    const pathname = url.pathname.replace(/\/$/, "");
    const method = (init?.method ?? "GET").toUpperCase();
    const headers = new Headers(init?.headers);

    if (pathname.endsWith("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-b616" });
    }
    if (pathname.endsWith("/api/v1/platform/auth/me") && method === "GET") {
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
      return jsonResponse(200, {
        methods: ["Cash", "ManualGCash", "BankTransfer", "Check", "ManualMaya", "Utang"],
      });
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
          requireReference: requireRef.ManualGCash,
          branchScope: "AllBranches",
          selectedBranchIds: [],
          canConfigure: true,
        },
        {
          methodCode: "BankTransfer",
          requiredCapability: "CreateSale",
          integrationMode: "Manual",
          settlementMode: "Immediate",
          availability: "Configurable",
          entitled: true,
          isEnabled: true,
          isCheckoutEligible: true,
          comingSoon: false,
          displayName: "Bank Transfer",
          requireReference: requireRef.BankTransfer,
          branchScope: "AllBranches",
          selectedBranchIds: [],
          canConfigure: true,
        },
        {
          methodCode: "Check",
          requiredCapability: "CreateSale",
          integrationMode: "Manual",
          settlementMode: "Deferred",
          availability: "Configurable",
          entitled: true,
          isEnabled: true,
          isCheckoutEligible: true,
          comingSoon: false,
          displayName: "Check",
          requireReference: requireRef.Check,
          branchScope: "AllBranches",
          selectedBranchIds: [],
          canConfigure: true,
        },
        {
          methodCode: "ManualMaya",
          requiredCapability: "CreateSale",
          integrationMode: "Manual",
          settlementMode: "Immediate",
          availability: "Configurable",
          entitled: true,
          isEnabled: true,
          isCheckoutEligible: true,
          comingSoon: false,
          displayName: "Maya",
          requireReference: requireRef.ManualMaya,
          branchScope: "AllBranches",
          selectedBranchIds: [],
          canConfigure: true,
        },
      ]);
    }
    if (pathname.endsWith(`/api/v1/pos/customers/${CUSTOMER_1}/credit-policy`) && method === "GET") {
      return jsonResponse(200, {
        customerId: CUSTOMER_1,
        status: "Approved",
        creditLimit: 5000,
        defaultTermDays: 14,
        outstandingAmount: 0,
        availableCredit: 5000,
      });
    }
    if (pathname.includes("/api/v1/pos/customers") && method === "GET") {
      return jsonResponse(200, {
        items: [
          {
            kind: "Customer",
            customerId: CUSTOMER_1,
            displayName: "Juan Dela Cruz",
            mobileNumber: "09171234567",
            status: "Active",
            creditStatus: "Approved",
            creditLimit: 5000,
            outstandingAmount: 0,
            availableCredit: 5000,
            defaultTermDays: 14,
          },
        ],
        totalCount: 1,
        page: 1,
        pageSize: 20,
      });
    }
    if (pathname.endsWith("/api/v1/pos/sales/quote") && method === "POST") {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        lines: Array<{ productId: string; quantity: number }>;
      };
      const dto = buildSaleDto(
        "00000000-0000-4000-8000-000000000000",
        reqOrgId,
        reqBranchId,
        body.lines ?? [],
      );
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
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      const saleId = String(body.saleId ?? "");
      const idempotencyKey = headers.get("idempotency-key");
      const clientPayloadHash = headers.get("x-pos-payload-hash");
      const m31ServerHash = canonicalM31Json(body);
      const hasGCashReferenceKey = Object.prototype.hasOwnProperty.call(body, "gCashReference");
      postCalls.push({
        saleId,
        orgId: reqOrgId,
        branchId: reqBranchId,
        idempotencyKey,
        clientPayloadHash,
        m31ServerHash,
        customerId: typeof body.customerId === "string" ? body.customerId : null,
        gCashReference: typeof body.gCashReference === "string" ? body.gCashReference : null,
        hasGCashReferenceKey,
        amountTendered: typeof body.amountTendered === "number" ? body.amountTendered : null,
        paymentMethod: String(body.paymentMethod ?? "Cash"),
        lines: (body.lines as Array<{ productId: string; quantity: number }>) ?? [],
      });

      const defaultHandle = (): Response => {
        const key = `${reqOrgId}:${saleId}`;
        const existing = recordedByOrgAndSale.get(key);
        if (existing) {
          const samePayload =
            clientPayloadHash && existing.clientPayloadHash
              ? clientPayloadHash === existing.clientPayloadHash && existing.m31ServerHash === m31ServerHash
              : existing.m31ServerHash === m31ServerHash;
          if (!samePayload) {
            if (options?.mismatchStyle === "domain_sale_id") {
              return jsonResponse(409, {
                type: "https://exits.dev/problems/conflict",
                title: "Conflict",
                status: 409,
                detail: "A different sale is already recorded under this SaleId.",
                errorCode: "pos.sale.id_payload_mismatch",
              });
            }
            return jsonResponse(409, {
              title: "Idempotency payload mismatch",
              status: 409,
              outcomeCode: "conflict_payload_mismatch",
              serverReference: existing.saleId,
            });
          }
          return jsonResponse(200, existing.dto, {
            "X-Pos-Idempotency-Outcome": "replayed",
          });
        }
        try {
          const dto = buildSaleDto(
            saleId,
            reqOrgId,
            reqBranchId,
            (body.lines as Array<{ productId: string; quantity: number }>) ?? [],
            String(body.paymentMethod ?? "Cash"),
            Number(body.amountTendered ?? 0),
            String(body.shiftId ?? shiftIdFor(reqOrgId, reqBranchId)),
            {
              customerId: typeof body.customerId === "string" ? body.customerId : null,
              gCashReference: typeof body.gCashReference === "string" ? body.gCashReference : null,
            },
          );
          recordedByOrgAndSale.set(key, {
            saleId,
            orgId: reqOrgId,
            branchId: reqBranchId,
            idempotencyKey,
            clientPayloadHash,
            m31ServerHash,
            dto,
          });
          return jsonResponse(201, dto, {
            "X-Pos-Idempotency-Outcome": "created",
          });
        } catch (err) {
          return jsonResponse(400, {
            title: "Invalid payment reference",
            status: 400,
            errorCode: "pos.sale.invalid_gcash_reference",
            detail: err instanceof Error ? err.message : String(err),
          });
        }
      };

      if (onPostSale) {
        return onPostSale({
          saleId,
          orgId: reqOrgId,
          branchId: reqBranchId,
          body,
          headers,
          defaultHandle,
        });
      }
      return defaultHandle();
    }
    const saleMatch = /\/api\/v1\/pos\/sales\/([0-9a-f-]+)$/i.exec(pathname);
    if (saleMatch && method === "GET") {
      const saleId = saleMatch[1]!;
      if (onGetSale) {
        const custom = await onGetSale(saleId, reqOrgId);
        if (custom) return custom;
      }
      const existing = recordedByOrgAndSale.get(`${reqOrgId}:${saleId}`);
      if (!existing) {
        return jsonResponse(404, {
          title: "Sale not found",
          status: 404,
          errorCode: "pos.sale.not_found",
        });
      }
      return jsonResponse(200, existing.dto);
    }
    if (pathname.includes("/api/v1/pos/business-profile") && method === "GET") {
      return jsonResponse(200, { businessName: "Store" });
    }
    return jsonResponse(200, {});
  };

  return {
    fetchImpl,
    postCalls,
    recordedByOrgAndSale,
    jsonResponse,
    setOnPostSale: (fn: typeof onPostSale) => {
      onPostSale = fn;
    },
    setOnGetSale: (fn: typeof onGetSale) => {
      onGetSale = fn;
    },
  };
}

type ControllerApi = {
  cart: ReturnType<typeof useSessionCart>;
  session: ReturnType<typeof useSession>;
  workspace: ReturnType<typeof useWorkspace>;
  navigate: ReturnType<typeof useNavigate>;
};

function HarnessController({ onReady }: { onReady: (api: ControllerApi) => void }) {
  const cart = useSessionCart();
  const session = useSession();
  const workspace = useWorkspace();
  const navigate = useNavigate();
  useEffect(() => {
    onReady({ cart, session, workspace, navigate });
  }, [cart, navigate, onReady, session, workspace]);
  return null;
}

function CheckoutHarness({
  initialPath = "/sell",
  onReady,
}: {
  initialPath?: string;
  onReady: (api: ControllerApi) => void;
}) {
  return (
    <MemoryRouter initialEntries={[initialPath]}>
      <AppProviders>
        <SessionProvider>
          <WorkspaceProvider>
            <SellingModeProvider>
              <SellingModeLifecycle />
              <SessionCartProvider>
                <SessionCartLifecycle />
                <ShiftContextProvider>
                  <HarnessController onReady={onReady} />
                  <Routes>
                    <Route path="/sell" element={<div data-testid="sell-screen">Sell</div>} />
                    <Route path="/sell/checkout" element={<CheckoutCashPage />} />
                    <Route
                      path="/sell/sales/:saleId/summary"
                      element={<div data-testid="transaction-summary-page">Summary</div>}
                    />
                    <Route path="/workspace" element={<div data-testid="workspace-screen">Workspace</div>} />
                  </Routes>
                </ShiftContextProvider>
              </SessionCartProvider>
            </SellingModeProvider>
          </WorkspaceProvider>
        </SessionProvider>
      </AppProviders>
    </MemoryRouter>
  );
}

async function bindOrgBranch(getApi: () => ControllerApi, orgId: string, branchId: string) {
  await waitFor(() => expect(getApi()?.session.status).toBe("authenticated"));
  await act(async () => {
    await getApi().workspace.bindDestination({
      experience: "start_selling",
      organizationId: orgId,
      organizationDisplayName: orgId === ORG_2 ? "Store Beta" : "Store Alpha",
      branchId,
      branchName: "Main Branch",
      route: "/sell",
      labelKey: "experience.startSelling",
    });
  });
  await waitFor(() => {
    expect(getApi().workspace.boundWorkspace?.organizationId).toBe(orgId);
    expect(getApi().workspace.boundWorkspace?.branchId).toBe(branchId);
    expect(getApi().workspace.sessionGrant?.accessToken).toBeTruthy();
  });
}

async function fillCashTender(user: ReturnType<typeof userEvent.setup>, amount: string) {
  const input = await screen.findByTestId("checkout-cash-received");
  await waitFor(() => expect(input).not.toBeDisabled());
  await user.clear(input);
  await user.type(input, amount);
}

async function expandPaymentMethods(user: ReturnType<typeof userEvent.setup>) {
  const toggle = await screen.findByTestId("checkout-payment-collapse-toggle");
  if (toggle.getAttribute("aria-expanded") === "false") {
    await user.click(toggle);
  }
}

async function recordHoldInBackendAndJournal(
  backend: ReturnType<typeof createB616Harness>,
  journal: CheckoutRecoveryJournal,
  scope: CheckoutAttemptScope,
  saleId: string,
  product: PosCatalogProductDto,
  quantity: number,
) {
  const amount = product.sellingPrice * quantity;
  await backend.fetchImpl("http://localhost/pos-api/api/v1/pos/sales", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Pos-Organization-Id": scope.organizationId,
      "X-Pos-Branch-Id": scope.branchId,
      "Idempotency-Key": saleId.replace(/-/g, ""),
      "X-Pos-Payload-Hash": `hash-${saleId}`,
    },
    body: JSON.stringify({
      saleId,
      shiftId: SHIFT_ORG1_B1,
      paymentMethod: "Cash",
      amountTendered: amount,
      lines: [{ productId: product.productId, quantity }],
    }),
  });
  await journal.claim(
    scope,
    {
      shiftId: SHIFT_ORG1_B1,
      amountToPay: amount,
      lineCount: 1,
      paymentMethod: "Cash",
      cartFingerprint: `fp-${saleId}`,
    },
    saleId,
    { exclusive: true },
  );
  await journal.markAwaitingDecision(saleId, scope);
}

describe("B6.1.6 Final PWA Financial Integrity Remediation", () => {
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory();
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem(INSTALL_KEY, INSTALL_ID);
    window.sessionStorage.removeItem(PENDING_QUOTATION_CONVERT_KEY);
    clearPosAccessToken();
    resetAuthenticationLostLatch();
    resetCheckoutRecoveryJournalForTests(null);
  });

  afterEach(() => {
    cleanup();
    resetCheckoutRecoveryJournalForTests(null);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe("DEF-B615-01: durable scope-level overflow protection across lifecycle transitions", () => {
    it("preserves both evicted-sale overflow protection and unrelated retained holds after confirming an unrelated cart", async () => {
      let clockMs = Date.parse("2026-12-23T08:00:00.000Z");
      const journal1 = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-1",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal1);

      const backend = createB616Harness();
      vi.stubGlobal("fetch", backend.fetchImpl);
      const user = userEvent.setup();

      const evictedChipsSaleId = "66666666-6666-4666-8666-000000000001";
      const evictedCokeSaleId = "66666666-6666-4666-8666-000000000002";
      await recordHoldInBackendAndJournal(backend, journal1, SCOPE_ORG1_B1, evictedChipsSaleId, CHIPS, 2);
      clockMs += 1_000;
      await recordHoldInBackendAndJournal(backend, journal1, SCOPE_ORG1_B1, evictedCokeSaleId, COKE, 2);

      // Push 20 RICE x 3 holds so S1 (CHIPS x 2) and S2 (COKE x 2) are evicted under bounded storage
      let newestRetainedRiceSaleId = "";
      for (let i = 3; i <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE + 2; i += 1) {
        clockMs += 1_000;
        const saleId = `66666666-6666-4666-8666-${String(i).padStart(12, "0")}`;
        newestRetainedRiceSaleId = saleId;
        await recordHoldInBackendAndJournal(backend, journal1, SCOPE_ORG1_B1, saleId, RICE, 3);
      }

      const holdsBefore = await journal1.listDecisionHolds(SCOPE_ORG1_B1);
      expect(holdsBefore).toHaveLength(CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE);

      // Step 1: Cashier checks out an unrelated cart (WATER x 1) -> overflow hold blocks until explicit confirmation
      let api!: ControllerApi;
      const view1 = render(<CheckoutHarness onReady={(next) => (api = next)} />);
      await bindOrgBranch(() => api, ORG_1, BRANCH_1);
      act(() => {
        api.cart.addProduct(WATER, 1);
        api.navigate("/sell/checkout");
      });
      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
      );
      expect(screen.getByTestId("checkout-confirm")).toBeDisabled();

      // Confirm ONLY this intended WATER x 1 purchase
      await user.click(screen.getByTestId("checkout-recovery-sell-separately"));
      await fillCashTender(user, "20");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
      await user.click(screen.getByTestId("checkout-confirm"));
      await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
      view1.unmount();

      // Unrelated retained hold S22 (RICE x 3) MUST NOT have been deleted!
      const holdsAfterWater = await journal1.listDecisionHolds(SCOPE_ORG1_B1);
      expect(holdsAfterWater).toHaveLength(CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE);
      expect(holdsAfterWater.some((h) => h.saleId === newestRetainedRiceSaleId)).toBe(true);

      const postsAfterWater = backend.postCalls.length;

      // Step 2: Rebuilding evicted S1 (CHIPS x 2) MUST STILL require confirmation (never silently submit!)
      const journal2 = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-2",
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
      expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
      expect(backend.postCalls).toHaveLength(postsAfterWater);
      view2.unmount();

      // Step 3: Rebuilding retained S22 (RICE x 3) MUST ALSO STILL require confirmation!
      const journal3 = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-3",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal3);
      render(<CheckoutHarness onReady={(next) => (api = next)} />);
      await bindOrgBranch(() => api, ORG_1, BRANCH_1);
      act(() => {
        api.cart.addProduct(RICE, 3);
        api.navigate("/sell/checkout");
      });
      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
      );
      expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
      expect(backend.postCalls).toHaveLength(postsAfterWater);
    });

    it("retains scope-level overflow protection even after owning tabs complete all retained holds", async () => {
      let clockMs = Date.parse("2026-12-23T08:15:00.000Z");
      const journal1 = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-complete-1",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal1);

      const backend = createB616Harness();
      vi.stubGlobal("fetch", backend.fetchImpl);

      // Evict S1 (CHIPS x 2) by inserting 21 total holds
      const retainedIds: string[] = [];
      await recordHoldInBackendAndJournal(
        backend,
        journal1,
        SCOPE_ORG1_B1,
        "66666666-6666-4666-8666-100000000001",
        CHIPS,
        2,
      );
      for (let i = 2; i <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE + 1; i += 1) {
        clockMs += 1_000;
        const saleId = `66666666-6666-4666-8666-${String(100000000000 + i).padStart(12, "0")}`;
        retainedIds.push(saleId);
        await recordHoldInBackendAndJournal(backend, journal1, SCOPE_ORG1_B1, saleId, RICE, 1);
      }

      // Owning tabs reconcile and complete EVERY retained hold (S2..S21)
      for (const saleId of retainedIds) {
        await journal1.complete(saleId, SCOPE_ORG1_B1);
      }
      expect(await journal1.listDecisionHolds(SCOPE_ORG1_B1)).toHaveLength(0);

      // Even with 0 individual holds left, durable scope-level overflow MUST still protect evicted S1!
      let api!: ControllerApi;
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

    it("invalidates per-purchase overflow confirmation if cart lines are edited before submission", async () => {
      let clockMs = Date.parse("2026-12-23T08:30:00.000Z");
      const journal = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-edit",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal);

      const backend = createB616Harness();
      vi.stubGlobal("fetch", backend.fetchImpl);
      const user = userEvent.setup();

      await recordHoldInBackendAndJournal(
        backend,
        journal,
        SCOPE_ORG1_B1,
        "66666666-6666-4666-8666-200000000001",
        CHIPS,
        2,
      );
      for (let i = 2; i <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE + 1; i += 1) {
        clockMs += 1_000;
        const saleId = `66666666-6666-4666-8666-${String(200000000000 + i).padStart(12, "0")}`;
        await recordHoldInBackendAndJournal(backend, journal, SCOPE_ORG1_B1, saleId, RICE, 1);
      }

      let api!: ControllerApi;
      render(<CheckoutHarness onReady={(next) => (api = next)} />);
      await bindOrgBranch(() => api, ORG_1, BRANCH_1);
      act(() => {
        api.cart.addProduct(WATER, 1);
        api.navigate("/sell/checkout");
      });
      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
      );

      // Cashier authorizes WATER x 1
      await user.click(screen.getByTestId("checkout-recovery-sell-separately"));
      await waitFor(() => expect(screen.queryByTestId("checkout-recovery")).toBeNull());

      // Cashier mutates cart lines (replaces WATER x 1 with CHIPS x 2 without clearing to 0 in between)
      act(() => {
        api.cart.addProduct(CHIPS, 2);
        api.cart.removeLine(`${WATER_ID}:base`);
      });

      // Mutated cart is a different purchase revision -> overflow protection MUST re-engage!
      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
      );
      expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
    });

    it("atomically blocks an already-mounted checkout tab at submission when another tab overflows the scope", async () => {
      let clockMs = Date.parse("2026-12-23T08:45:00.000Z");
      const journal = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-race",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal);

      const backend = createB616Harness();
      vi.stubGlobal("fetch", backend.fetchImpl);
      const user = userEvent.setup();

      let api!: ControllerApi;
      render(<CheckoutHarness onReady={(next) => (api = next)} />);
      await bindOrgBranch(() => api, ORG_1, BRANCH_1);

      // Tab A mounts cleanly on /sell/checkout BEFORE any holds exist
      act(() => {
        api.cart.addProduct(CHIPS, 2);
        api.navigate("/sell/checkout");
      });
      await fillCashTender(user, "100");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

      // Background tabs overflow SCOPE_ORG1_B1 (evicting S1 = CHIPS x 2 while retaining 20 RICE x 1 holds)
      const siblingJournal = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-sibling",
        now: () => clockMs,
        locks: null,
      });
      await recordHoldInBackendAndJournal(
        backend,
        siblingJournal,
        SCOPE_ORG1_B1,
        "66666666-6666-4666-8666-300000000001",
        CHIPS,
        2,
      );
      for (let i = 2; i <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE + 1; i += 1) {
        clockMs += 1_000;
        const saleId = `66666666-6666-4666-8666-${String(300000000000 + i).padStart(12, "0")}`;
        await recordHoldInBackendAndJournal(backend, siblingJournal, SCOPE_ORG1_B1, saleId, RICE, 1);
      }
      siblingJournal.close();

      const postsBeforeClick = backend.postCalls.length;

      // Tab A clicks Confirm sale -> atomic revalidation MUST block without dispatching POST /api/v1/pos/sales!
      await user.click(screen.getByTestId("checkout-confirm"));

      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute("data-recovery-confirmation", "required"),
      );
      expect(screen.queryByTestId("transaction-summary-page")).toBeNull();
      expect(backend.postCalls).toHaveLength(postsBeforeClick);
    });

    it("isolates scope-level overflow strictly to the overflowed user, organization and branch", async () => {
      let clockMs = Date.parse("2026-12-23T09:00:00.000Z");
      const journal = new CheckoutRecoveryJournal({
        tabId: "b616-ovf-scope",
        now: () => clockMs,
        locks: null,
      });
      resetCheckoutRecoveryJournalForTests(journal);

      const backend = createB616Harness();
      vi.stubGlobal("fetch", backend.fetchImpl);
      const user = userEvent.setup();

      for (let i = 1; i <= CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE + 2; i += 1) {
        clockMs += 1_000;
        const saleId = `66666666-6666-4666-8666-${String(400000000000 + i).padStart(12, "0")}`;
        await recordHoldInBackendAndJournal(backend, journal, SCOPE_ORG1_B1, saleId, RICE, 1);
      }
      expect(await journal.getScopeOverflow(SCOPE_ORG1_B1)).not.toBeNull();
      expect(
        await journal.getScopeOverflow({ userId: OWNER_ID, organizationId: ORG_1, branchId: BRANCH_2 }),
      ).toBeNull();
      expect(
        await journal.getScopeOverflow({ userId: OWNER_ID, organizationId: ORG_2, branchId: BRANCH_ORG2 }),
      ).toBeNull();
      expect(
        await journal.getScopeOverflow({ userId: CASHIER_B, organizationId: ORG_1, branchId: BRANCH_1 }),
      ).toBeNull();

      let api!: ControllerApi;
      render(<CheckoutHarness onReady={(next) => (api = next)} />);

      // Other branch in same org and other org are NOT blocked by ORG_1/BRANCH_1's overflow
      await bindOrgBranch(() => api, ORG_2, BRANCH_ORG2);
      act(() => {
        api.cart.addProduct(BETA_COFFEE, 1);
        api.navigate("/sell/checkout");
      });
      await fillCashTender(user, "50");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
      expect(screen.queryByTestId("checkout-recovery")).toBeNull();

      await bindOrgBranch(() => api, ORG_1, BRANCH_2);
      act(() => {
        api.cart.addProduct(CHIPS, 1);
        api.navigate("/sell/checkout");
      });
      await fillCashTender(user, "20");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
      expect(screen.queryByTestId("checkout-recovery")).toBeNull();
      await user.click(screen.getByTestId("checkout-confirm"));
      await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
    });
  });

  describe("DEF-B615-02: unified payment-reference serialization, identity, hashing and reconciliation", () => {
    it.each([
      { paymentMethod: "ManualGCash" as const, acceptsReference: true },
      { paymentMethod: "BankTransfer" as const, acceptsReference: true },
      { paymentMethod: "Check" as const, acceptsReference: true },
      { paymentMethod: "ManualMaya" as const, acceptsReference: true },
      { paymentMethod: "Cash" as const, acceptsReference: false },
      { paymentMethod: "Utang" as const, acceptsReference: false },
    ])(
      "serializes, normalizes and hashes payment references consistently for $paymentMethod",
      async ({ paymentMethod, acceptsReference }) => {
        const baseReq = {
          saleId: "77777777-7777-4777-8777-000000000001",
          shiftId: SHIFT_ORG1_B1,
          paymentMethod,
          lines: [{ productId: CHIPS_ID, quantity: 1 }],
          ...(paymentMethod === "Cash" ? { amountTendered: 15 } : {}),
          ...(paymentMethod === "Utang" ? { customerId: CUSTOMER_1 } : {}),
        };

        const withTrimmedRef = buildCheckoutSalePayload({
          ...baseReq,
          gCashReference: "  REF-ABC-123  ",
        });
        const withEmptyRef = buildCheckoutSalePayload({
          ...baseReq,
          gCashReference: "",
        });
        const withWhitespaceRef = buildCheckoutSalePayload({
          ...baseReq,
          gCashReference: "   ",
        });
        const withoutRef = buildCheckoutSalePayload(baseReq);

        if (acceptsReference) {
          expect(withTrimmedRef.gCashReference).toBe("REF-ABC-123");
          const fpA = await computeCheckoutTransactionFingerprint(
            { ...baseReq, gCashReference: "REF-ABC-123" },
            15,
            "cart-inst-1",
          );
          const fpB = await computeCheckoutTransactionFingerprint(
            { ...baseReq, gCashReference: "REF-XYZ-999" },
            15,
            "cart-inst-1",
          );
          const fpNone = await computeCheckoutTransactionFingerprint(baseReq, 15, "cart-inst-1");
          expect(fpA).not.toBe(fpB);
          expect(fpA).not.toBe(fpNone);
          expect(
            checkoutTransactionIdentity({ ...baseReq, gCashReference: "REF-ABC-123" }, 15, "cart-inst-1"),
          ).not.toBe(
            checkoutTransactionIdentity({ ...baseReq, gCashReference: "REF-XYZ-999" }, 15, "cart-inst-1"),
          );
        } else {
          expect("gCashReference" in withTrimmedRef).toBe(false);
        }

        expect("gCashReference" in withEmptyRef).toBe(false);
        expect("gCashReference" in withWhitespaceRef).toBe(false);
        expect("gCashReference" in withoutRef).toBe(false);
      },
    );

    it.each([
      {
        label: "Cash (tendered amount, no payment reference)",
        cardTestId: "checkout-pay-cash",
        apiMethod: "Cash" as const,
        requireReference: false,
        inputReference: null,
        expectedWireReference: null,
      },
      {
        label: "ManualGCash (required reference)",
        cardTestId: "checkout-pay-gcash",
        apiMethod: "ManualGCash" as const,
        requireReference: true,
        inputReference: "GC-REQ-1001",
        expectedWireReference: "GC-REQ-1001",
      },
      {
        label: "ManualGCash (optional empty reference)",
        cardTestId: "checkout-pay-gcash",
        apiMethod: "ManualGCash" as const,
        requireReference: false,
        inputReference: "",
        expectedWireReference: null,
      },
      {
        label: "BankTransfer (required reference)",
        cardTestId: "checkout-pay-bank-transfer",
        apiMethod: "BankTransfer" as const,
        requireReference: true,
        inputReference: "  BT-REF-99100  ",
        expectedWireReference: "BT-REF-99100",
      },
      {
        label: "BankTransfer (optional empty reference)",
        cardTestId: "checkout-pay-bank-transfer",
        apiMethod: "BankTransfer" as const,
        requireReference: false,
        inputReference: "",
        expectedWireReference: null,
      },
      {
        label: "Check (required reference)",
        cardTestId: "checkout-pay-check",
        apiMethod: "Check" as const,
        requireReference: true,
        inputReference: "CHK-004421",
        expectedWireReference: "CHK-004421",
      },
      {
        label: "Check (optional empty reference)",
        cardTestId: "checkout-pay-check",
        apiMethod: "Check" as const,
        requireReference: false,
        inputReference: "",
        expectedWireReference: null,
      },
      {
        label: "ManualMaya (optional non-empty reference)",
        cardTestId: "checkout-pay-maya",
        apiMethod: "ManualMaya" as const,
        requireReference: false,
        inputReference: "MAYA-OPT-5511",
        expectedWireReference: "MAYA-OPT-5511",
      },
      {
        label: "ManualMaya (optional empty reference)",
        cardTestId: "checkout-pay-maya",
        apiMethod: "ManualMaya" as const,
        requireReference: false,
        inputReference: "",
        expectedWireReference: null,
      },
      {
        label: "ManualMaya (required reference)",
        cardTestId: "checkout-pay-maya",
        apiMethod: "ManualMaya" as const,
        requireReference: true,
        inputReference: "MAYA-REQ-7788",
        expectedWireReference: "MAYA-REQ-7788",
      },
      {
        label: "Utang (customer credit, no payment reference)",
        cardTestId: "checkout-pay-utang",
        apiMethod: "Utang" as const,
        requireReference: false,
        inputReference: null,
        expectedWireReference: null,
      },
    ])(
      "completes clean HTTP 201 checkout and navigates to summary for $label",
      async ({ cardTestId, apiMethod, requireReference, inputReference, expectedWireReference }) => {
        const journal = new CheckoutRecoveryJournal({ tabId: `b616-${apiMethod}`, locks: null });
        resetCheckoutRecoveryJournalForTests(journal);

        const backend = createB616Harness({
          requireReferenceByMethod: { [apiMethod]: requireReference },
        });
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

        await expandPaymentMethods(user);
        await user.click(await screen.findByTestId(cardTestId));

        if (apiMethod === "Cash") {
          await fillCashTender(user, "20");
        } else if (apiMethod === "Utang") {
          await user.click(await screen.findByText("Juan Dela Cruz"));
        } else if (inputReference !== null && inputReference.length > 0) {
          const refInput = await screen.findByTestId("checkout-gcash-reference");
          await user.clear(refInput);
          await user.type(refInput, inputReference);
        }

        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
        await user.click(screen.getByTestId("checkout-confirm"));

        await waitFor(() => expect(screen.getByTestId("transaction-summary-page")).toBeInTheDocument());
        expect(api.cart.lines).toEqual([]);
        expect(await journal.findActiveAttempt(SCOPE_ORG1_B1)).toBeNull();
        expect(await journal.listDecisionHolds(SCOPE_ORG1_B1)).toEqual([]);

        expect(backend.postCalls).toHaveLength(1);
        expect(backend.postCalls[0]!.paymentMethod).toBe(apiMethod);
        expect(backend.postCalls[0]!.gCashReference).toBe(expectedWireReference);
        expect(backend.postCalls[0]!.hasGCashReferenceKey).toBe(expectedWireReference !== null);
      },
    );

    it.each([
      {
        label: "BankTransfer changed reference",
        cardTestId: "checkout-pay-bank-transfer",
        apiMethod: "BankTransfer" as const,
        firstRef: "BT-FIRST-111",
        secondRef: "BT-SECOND-222",
      },
      {
        label: "Check changed reference",
        cardTestId: "checkout-pay-check",
        apiMethod: "Check" as const,
        firstRef: "CHK-FIRST-111",
        secondRef: "CHK-SECOND-222",
      },
      {
        label: "ManualMaya empty-to-non-empty reference",
        cardTestId: "checkout-pay-maya",
        apiMethod: "ManualMaya" as const,
        firstRef: "",
        secondRef: "MAYA-ADDED-222",
      },
      {
        label: "ManualGCash non-empty-to-empty reference",
        cardTestId: "checkout-pay-gcash",
        apiMethod: "ManualGCash" as const,
        firstRef: "GC-INITIAL-111",
        secondRef: "",
      },
    ])(
      "holds checkout with confirmation=required when retry changes reference on $label",
      async ({ cardTestId, apiMethod, firstRef, secondRef }) => {
        const backend = createB616Harness({
          requireReferenceByMethod: { [apiMethod]: false },
        });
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

        await expandPaymentMethods(user);
        await user.click(await screen.findByTestId(cardTestId));

        if (firstRef.length > 0) {
          const refInput = await screen.findByTestId("checkout-gcash-reference");
          await user.clear(refInput);
          await user.type(refInput, firstRef);
        }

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

        delayedCommit!();
        backend.setOnPostSale(null);

        await waitFor(() => expect(screen.getByTestId("checkout-gcash-reference")).not.toBeDisabled());
        const refInputAfter = screen.getByTestId("checkout-gcash-reference");
        await user.clear(refInputAfter);
        if (secondRef.length > 0) {
          await user.type(refInputAfter, secondRef);
        }
        await user.click(screen.getByTestId("checkout-confirm"));

        await waitFor(() =>
          expect(screen.getByTestId("checkout-recovery")).toHaveAttribute(
            "data-recovery-confirmation",
            "required",
          ),
        );
        expect(screen.queryByTestId("transaction-summary-page")).toBeNull();
        expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
        expect(backend.postCalls).toHaveLength(2);
        expect(backend.postCalls[0]!.gCashReference).toBe(firstRef || null);
        expect(backend.postCalls[1]!.gCashReference).toBe(secondRef || null);
        expect(backend.postCalls[0]!.clientPayloadHash).not.toBe(
          backend.postCalls[1]!.clientPayloadHash,
        );
      },
    );
  });

  describe("DEF-B615-03: pos.sale.id_payload_mismatch recorded-transaction conflict classification", () => {
    it("classifies HTTP 409 pos.sale.id_payload_mismatch as recorded_elsewhere", () => {
      const domainMismatchError = new PosApiError(409, {
        title: "Conflict",
        status: 409,
        detail: "A different sale is already recorded under this SaleId.",
        errorCode: "pos.sale.id_payload_mismatch",
      });
      expect(
        classifyCheckoutFailure(domainMismatchError, "88888888-8888-4888-8888-000000000099"),
      ).toEqual({
        kind: "recorded_elsewhere",
        saleId: "88888888-8888-4888-8888-000000000099",
      });
    });

    it.each([
      { mismatchStyle: "domain_sale_id" as const, label: "409 errorCode=pos.sale.id_payload_mismatch" },
      { mismatchStyle: "idempotency_header" as const, label: "409 outcomeCode=conflict_payload_mismatch" },
    ])(
      "preserves recovery hold and blocks duplicate sale on $label",
      async ({ mismatchStyle }) => {
        const journal = new CheckoutRecoveryJournal({ tabId: `b616-${mismatchStyle}`, locks: null });
        resetCheckoutRecoveryJournalForTests(journal);

        const backend = createB616Harness({ mismatchStyle });
        vi.stubGlobal("fetch", backend.fetchImpl);
        const user = userEvent.setup();

        let api!: ControllerApi;
        const view = render(<CheckoutHarness onReady={(next) => (api = next)} />);
        await bindOrgBranch(() => api, ORG_1, BRANCH_1);

        act(() => {
          api.cart.addProduct(CHIPS, 2);
          api.navigate("/sell/checkout");
        });
        await fillCashTender(user, "50");
        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

        let delayedCommit: (() => Response) | null = null;
        backend.setOnPostSale(async ({ defaultHandle }) => {
          if (!delayedCommit) {
            delayedCommit = defaultHandle;
            throw new TypeError("Failed to fetch");
          }
          return defaultHandle();
        });

        await user.click(screen.getByTestId("checkout-confirm"));
        await screen.findByTestId("checkout-error");

        // Delayed POST #1 commits (CHIPS x 2, Cash 50) while cashier edits tender to 100 and retries
        delayedCommit!();
        backend.setOnPostSale(null);

        await fillCashTender(user, "100");
        await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
        await user.click(screen.getByTestId("checkout-confirm"));

        // Must enter durable awaiting_decision hold (NEVER releaseRejected + fresh duplicate SaleId!)
        await waitFor(() =>
          expect(screen.getByTestId("checkout-recovery")).toHaveAttribute(
            "data-recovery-confirmation",
            "required",
          ),
        );
        expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
        expect(backend.recordedByOrgAndSale.size).toBe(1);
        expect(await journal.listDecisionHolds(SCOPE_ORG1_B1)).toHaveLength(1);

        // Reloading with CHIPS x 2 still enforces the recovery hold!
        view.unmount();
        const journalReloaded = new CheckoutRecoveryJournal({
          tabId: `b616-${mismatchStyle}-reload`,
          locks: null,
        });
        resetCheckoutRecoveryJournalForTests(journalReloaded);
        render(<CheckoutHarness onReady={(next) => (api = next)} />);
        await bindOrgBranch(() => api, ORG_1, BRANCH_1);
        act(() => {
          api.cart.addProduct(CHIPS, 2);
          api.navigate("/sell/checkout");
        });
        await waitFor(() =>
          expect(screen.getByTestId("checkout-recovery")).toHaveAttribute(
            "data-recovery-confirmation",
            "required",
          ),
        );
        expect(screen.getByTestId("checkout-confirm")).toBeDisabled();
      },
    );

    it("preserves unresolved recovery protection if follow-up GET /sales/{id} fails after 409 pos.sale.id_payload_mismatch", async () => {
      const journal = new CheckoutRecoveryJournal({ tabId: "b616-mismatch-503", locks: null });
      resetCheckoutRecoveryJournalForTests(journal);

      const backend = createB616Harness({ mismatchStyle: "domain_sale_id" });
      vi.stubGlobal("fetch", backend.fetchImpl);
      const user = userEvent.setup();

      let api!: ControllerApi;
      render(<CheckoutHarness onReady={(next) => (api = next)} />);
      await bindOrgBranch(() => api, ORG_1, BRANCH_1);

      act(() => {
        api.cart.addProduct(CHIPS, 2);
        api.navigate("/sell/checkout");
      });
      await fillCashTender(user, "50");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());

      let delayedCommit: (() => Response) | null = null;
      backend.setOnPostSale(async ({ defaultHandle }) => {
        if (!delayedCommit) {
          delayedCommit = defaultHandle;
          throw new TypeError("Failed to fetch");
        }
        return defaultHandle();
      });

      await user.click(screen.getByTestId("checkout-confirm"));
      await screen.findByTestId("checkout-error");

      delayedCommit!();
      backend.setOnPostSale(null);
      backend.setOnGetSale(async () => backend.jsonResponse(503, { title: "Service Unavailable" }));

      await fillCashTender(user, "100");
      await waitFor(() => expect(screen.getByTestId("checkout-confirm")).toBeEnabled());
      await user.click(screen.getByTestId("checkout-confirm"));

      await waitFor(() =>
        expect(screen.getByTestId("checkout-recovery")).toHaveAttribute(
          "data-recovery-status",
          "unknown",
        ),
      );
      expect(await journal.findActiveAttempt(SCOPE_ORG1_B1)).toMatchObject({ state: "unknown" });
    });
  });
});
