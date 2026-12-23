import { z } from "zod";
import type { PosWorkspaceScope } from "@/api/pos/pos-http";
import { posRequest, posRequestWithStatus } from "@/api/pos/pos-http";
import {
  buildPosMutationIdempotencyHeaders,
  OFFLINE_OPERATION_TYPES,
} from "@/api/pos/pos-mutation-idempotency";

const SALES_PATH = "/api/v1/pos/sales";
const QUOTE_PATH = "/api/v1/pos/sales/quote";

/** .NET Guid strings are not always RFC UUID version-nibble compliant. */
const guidSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/);

/**
 * Checkout sale methods accepted by the API.
 * Online/provider channels (Card, GCash provider, …) stay out of React checkout UX.
 */
export const checkoutPaymentMethodSchema = z.enum([
  "Cash",
  "ManualGCash",
  "Utang",
  "BankTransfer",
  "Check",
  "ManualMaya",
]);
export type CheckoutPaymentMethod = z.infer<typeof checkoutPaymentMethodSchema>;

export const GCASH_REFERENCE_MAX_LENGTH = 64;
export const VOID_REASON_MAX_LENGTH = 512;

/**
 * A server-signed offline price lease, replayed verbatim (RMAP-21 Review Repair 01).
 *
 * The client never edits these fields: `signature` covers all of them, and the server prices the
 * line from the lease rather than from anything else the line carries.
 */
export const offlinePriceAuthorityTokenSchema = z.object({
  authorityId: guidSchema,
  organizationId: guidSchema,
  productId: guidSchema,
  signature: z.string().min(1),
  issuedAtUtc: z.string().min(1),
  expiresAtUtc: z.string().min(1),
  unitPrice: z.number(),
  unitOfMeasure: z.string().min(1),
  sellingMode: z.string().min(1),
  branchId: guidSchema.nullable().optional(),
  sellingUnitId: guidSchema.nullable().optional(),
});

export const checkoutSaleLineRequestSchema = z.object({
  productId: guidSchema,
  quantity: z.number(),
  sellingUnitId: guidSchema.optional(),
  enteredQuantity: z.number().optional(),
  /**
   * Offline Cash only. Sent alongside the lease so the queued sale and the paper receipt carry the
   * same amounts; the server treats them as claims to check against the lease, never as prices.
   */
  unitPriceSnapshot: z.number().optional(),
  unitOfMeasure: z.string().optional(),
  sellingMode: z.string().optional(),
  lineTotal: z.number().optional(),
  offlinePriceAuthority: offlinePriceAuthorityTokenSchema.optional(),
});

export const commercialDiscountIntentRequestSchema = z.object({
  scope: z.enum(["Line", "Sale"]),
  method: z.enum(["Percentage", "FixedAmount"]),
  value: z.number(),
  reason: z.string().min(1),
  productId: guidSchema.optional(),
  lineNumber: z.number().int().positive().optional(),
});

/** Per-sale unit-price override intent (RMAP-B01 / RMAP-12b). Server resolves baseline. */
export const salePriceOverrideIntentRequestSchema = z.object({
  requestedUnitPrice: z.number(),
  reason: z.string().min(1),
  productId: guidSchema.optional(),
  lineNumber: z.number().int().positive().optional(),
  expectedBaselineUnitPrice: z.number().optional(),
});

export const checkoutSellerDocumentIdentityRequestSchema = z.object({
  businessName: z.string().max(200).optional(),
  publicOrganizationId: z.string().max(32).optional(),
  logoUrl: z.string().max(2048).optional(),
  address: z.string().max(512).optional(),
  phone: z.string().max(64).optional(),
  email: z.string().max(256).optional(),
  branchName: z.string().max(200).optional(),
  branchAddress: z.string().max(512).optional(),
  showLogo: z.boolean().optional(),
  showBusinessAddress: z.boolean().optional(),
  showBusinessPhone: z.boolean().optional(),
  showBusinessEmail: z.boolean().optional(),
  showBranchName: z.boolean().optional(),
  showBranchAddress: z.boolean().optional(),
});

export const checkoutSaleRequestSchema = z.object({
  lines: z.array(checkoutSaleLineRequestSchema).min(1),
  paymentMethod: checkoutPaymentMethodSchema,
  amountTendered: z.number().optional(),
  gCashReference: z.string().trim().max(GCASH_REFERENCE_MAX_LENGTH).optional(),
  saleId: guidSchema,
  shiftId: guidSchema,
  customerId: guidSchema.optional(),
  /** ISO date `YYYY-MM-DD` for optional Utang due date (DateOnly). */
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  buyerPartyKind: z.enum(["WalkIn", "ExternalCustomer", "Personal", "Organization"]).optional(),
  buyerDisplayNameSnapshot: z.string().max(128).optional(),
  buyerPersonalPublicUserId: z.string().max(64).optional(),
  buyerOrganizationId: guidSchema.optional(),
  buyerPublicOrganizationId: z.string().max(9).optional(),
  buyerConnectionId: guidSchema.optional(),
  discounts: z.array(commercialDiscountIntentRequestSchema).optional(),
  priceOverrides: z.array(salePriceOverrideIntentRequestSchema).optional(),
  sellerDocumentIdentity: checkoutSellerDocumentIdentityRequestSchema.optional(),
  quotationId: guidSchema.optional(),
});

/** Quote uses the same line/discount/override contract; tender/saleId/shift are not required. */
export const quoteSaleRequestSchema = z.object({
  lines: z.array(checkoutSaleLineRequestSchema).min(1),
  paymentMethod: checkoutPaymentMethodSchema.optional(),
  amountTendered: z.number().optional(),
  customerId: guidSchema.optional(),
  discounts: z.array(commercialDiscountIntentRequestSchema).optional(),
  priceOverrides: z.array(salePriceOverrideIntentRequestSchema).optional(),
});

export const voidSaleRequestSchema = z.object({
  reason: z.string().min(1).max(VOID_REASON_MAX_LENGTH),
});

export type CheckoutSaleLineRequest = z.infer<typeof checkoutSaleLineRequestSchema>;
export type OfflinePriceAuthorityToken = z.infer<typeof offlinePriceAuthorityTokenSchema>;
export type CommercialDiscountIntentRequest = z.infer<typeof commercialDiscountIntentRequestSchema>;
export type SalePriceOverrideIntentRequest = z.infer<typeof salePriceOverrideIntentRequestSchema>;
export type CheckoutSaleRequest = z.infer<typeof checkoutSaleRequestSchema>;
export type QuoteSaleRequest = z.infer<typeof quoteSaleRequestSchema>;
export type VoidSaleRequest = z.infer<typeof voidSaleRequestSchema>;

export const posSaleLineDtoSchema = z.object({
  saleLineId: guidSchema,
  productId: guidSchema,
  lineNumber: z.number(),
  name: z.string(),
  sku: z.string().nullable().optional(),
  barcode: z.string().nullable().optional(),
  unitOfMeasure: z.string(),
  sellingMode: z.string(),
  unitPrice: z.number(),
  quantity: z.number(),
  lineTotal: z.number(),
  grossLineTotal: z.number().optional(),
  lineDiscountAmount: z.number().optional(),
  saleDiscountAllocatedAmount: z.number().optional(),
  unitCostSnapshot: z.number().nullable().optional(),
  lineCostSnapshot: z.number().nullable().optional(),
});

export const posSaleQuotePriceOverrideDtoSchema = z.object({
  lineNumber: z.number(),
  baselineUnitPrice: z.number(),
  appliedUnitPrice: z.number(),
  reason: z.string(),
});

export const posSaleDtoSchema = z.object({
  saleId: guidSchema,
  organizationId: guidSchema,
  saleNumber: z.string(),
  status: z.string(),
  paymentMethod: z.string(),
  subtotal: z.number(),
  total: z.number(),
  taxAmount: z.number(),
  amountTendered: z.number().nullable().optional(),
  changeAmount: z.number().nullable().optional(),
  gCashReference: z.string().nullable().optional(),
  recordedAtUtc: z.string(),
  recordedBy: guidSchema,
  voidedAtUtc: z.string().nullable().optional(),
  voidedBy: guidSchema.nullable().optional(),
  voidReason: z.string().nullable().optional(),
  updatedAtUtc: z.string(),
  lines: z.array(posSaleLineDtoSchema),
  customerId: guidSchema.nullable().optional(),
  linkedCreditEntryId: guidSchema.nullable().optional(),
  customerDisplayName: z.string().nullable().optional(),
  shiftId: guidSchema.nullable().optional(),
  shiftNumber: z.string().nullable().optional(),
  registerId: guidSchema.nullable().optional(),
  registerCode: z.string().nullable().optional(),
  registerName: z.string().nullable().optional(),
  storeDisplayName: z.string().nullable().optional(),
  currencyCode: z.string().nullable().optional(),
  documentKind: z.string().optional(),
  branchId: guidSchema.nullable().optional(),
  grossSubtotal: z.number().optional(),
  discountTotal: z.number().optional(),
  lineDiscountTotal: z.number().optional(),
  saleDiscountTotal: z.number().optional(),
  // Server Map() emits null when no overrides were applied (not omitted).
  priceOverrides: z.array(posSaleQuotePriceOverrideDtoSchema).nullable().optional(),
  costStatus: z.string().nullable().optional(),
  totalCostSnapshot: z.number().nullable().optional(),
  grossProfit: z.number().nullable().optional(),
  grossMarginPercent: z.number().nullable().optional(),
});

export type PosSaleLineDto = z.infer<typeof posSaleLineDtoSchema>;
export type PosSaleDto = z.infer<typeof posSaleDtoSchema>;
export type PosSaleQuotePriceOverrideDto = z.infer<typeof posSaleQuotePriceOverrideDtoSchema>;

export const posSaleQuoteLineDtoSchema = z.object({
  lineNumber: z.number(),
  productId: guidSchema,
  name: z.string(),
  unitOfMeasure: z.string(),
  sellingMode: z.string(),
  unitPrice: z.number(),
  quantity: z.number(),
  grossLineTotal: z.number(),
  lineDiscountAmount: z.number(),
  saleDiscountAllocatedAmount: z.number(),
  lineTotal: z.number(),
  baselineUnitPrice: z.number().nullable().optional(),
});

export const posSaleQuoteDiscountDtoSchema = z.object({
  scope: z.string(),
  method: z.string(),
  requestedValue: z.number(),
  calculatedAmount: z.number(),
  reason: z.string(),
  lineNumber: z.number().nullable().optional(),
});

export const posSaleQuoteDtoSchema = z.object({
  grossSubtotal: z.number(),
  lineDiscountTotal: z.number(),
  saleDiscountTotal: z.number(),
  discountTotal: z.number(),
  subtotal: z.number(),
  taxAmount: z.number(),
  total: z.number(),
  taxPricingMode: z.string().nullable().optional(),
  lines: z.array(posSaleQuoteLineDtoSchema),
  discounts: z.array(posSaleQuoteDiscountDtoSchema),
  priceOverrides: z.array(posSaleQuotePriceOverrideDtoSchema).nullable().optional(),
});

export type PosSaleQuoteLineDto = z.infer<typeof posSaleQuoteLineDtoSchema>;
export type PosSaleQuoteDiscountDto = z.infer<typeof posSaleQuoteDiscountDtoSchema>;
export type PosSaleQuoteDto = z.infer<typeof posSaleQuoteDtoSchema>;

export const posSalePagedResultSchema = z.object({
  items: z.array(posSaleDtoSchema),
  totalCount: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export type PosSalePagedResult = z.infer<typeof posSalePagedResultSchema>;

function appendQuery(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  }
  const serialized = query.toString();
  return serialized ? `${path}?${serialized}` : path;
}

function parseSale(payload: unknown): PosSaleDto {
  try {
    return posSaleDtoSchema.parse(payload);
  } catch (error) {
    if (import.meta.env.DEV && error instanceof z.ZodError) {
      console.warn("[pos-sales] sale response contract mismatch", {
        issues: error.issues.map((issue) => ({
          path: issue.path.join("."),
          code: issue.code,
          message: issue.message,
        })),
      });
    }
    throw error;
  }
}

function serializeLines(lines: CheckoutSaleLineRequest[]): Record<string, unknown>[] {
  return lines.map((line) => {
    const entry: Record<string, unknown> = {
      productId: line.productId,
      quantity: line.quantity,
    };
    if (line.sellingUnitId) {
      entry.sellingUnitId = line.sellingUnitId;
    }
    if (line.enteredQuantity !== undefined) {
      entry.enteredQuantity = line.enteredQuantity;
    }
    if (line.offlinePriceAuthority) {
      const lease = line.offlinePriceAuthority;
      entry.offlinePriceAuthority = {
        authorityId: lease.authorityId,
        organizationId: lease.organizationId,
        productId: lease.productId,
        signature: lease.signature,
        issuedAtUtc: lease.issuedAtUtc,
        expiresAtUtc: lease.expiresAtUtc,
        unitPrice: lease.unitPrice,
        unitOfMeasure: lease.unitOfMeasure,
        sellingMode: lease.sellingMode,
        branchId: lease.branchId ?? null,
        sellingUnitId: lease.sellingUnitId ?? null,
      };
      if (line.unitPriceSnapshot !== undefined) {
        entry.unitPriceSnapshot = line.unitPriceSnapshot;
      }
      if (line.unitOfMeasure) {
        entry.unitOfMeasure = line.unitOfMeasure;
      }
      if (line.sellingMode) {
        entry.sellingMode = line.sellingMode;
      }
      if (line.lineTotal !== undefined) {
        entry.lineTotal = line.lineTotal;
      }
    }
    return entry;
  });
}

function serializeDiscounts(
  discounts: CommercialDiscountIntentRequest[] | undefined,
): Record<string, unknown>[] | undefined {
  if (!discounts || discounts.length === 0) {
    return undefined;
  }
  return discounts.map((discount) => {
    const entry: Record<string, unknown> = {
      scope: discount.scope,
      method: discount.method,
      value: discount.value,
      reason: discount.reason,
    };
    if (discount.productId) {
      entry.productId = discount.productId;
    }
    if (discount.lineNumber !== undefined) {
      entry.lineNumber = discount.lineNumber;
    }
    return entry;
  });
}

function serializePriceOverrides(
  overrides: SalePriceOverrideIntentRequest[] | undefined,
): Record<string, unknown>[] | undefined {
  if (!overrides || overrides.length === 0) {
    return undefined;
  }
  return overrides.map((item) => {
    const entry: Record<string, unknown> = {
      requestedUnitPrice: item.requestedUnitPrice,
      reason: item.reason,
    };
    if (item.productId) {
      entry.productId = item.productId;
    }
    if (item.lineNumber !== undefined) {
      entry.lineNumber = item.lineNumber;
    }
    if (item.expectedBaselineUnitPrice !== undefined) {
      entry.expectedBaselineUnitPrice = item.expectedBaselineUnitPrice;
    }
    return entry;
  });
}

export const MANUAL_REFERENCE_PAYMENT_METHODS = [
  "ManualGCash",
  "BankTransfer",
  "Check",
  "ManualMaya",
] as const satisfies readonly CheckoutPaymentMethod[];

export function acceptsManualPaymentReference(method: CheckoutPaymentMethod): boolean {
  return (
    method === "ManualGCash" ||
    method === "BankTransfer" ||
    method === "Check" ||
    method === "ManualMaya"
  );
}

/**
 * Canonical payment-reference normalization shared across wire serialization, payload hashing,
 * transaction identity and live-terms reconciliation. Only manual-confirmation payment methods
 * (`ManualGCash`, `BankTransfer`, `Check`, `ManualMaya`) carry `gCashReference`, trimmed to non-empty.
 */
export function normalizeCheckoutPaymentReference(
  method: CheckoutPaymentMethod,
  reference: string | null | undefined,
): string | null {
  if (!acceptsManualPaymentReference(method) || typeof reference !== "string") {
    return null;
  }
  const trimmed = reference.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Wire body for POST /api/v1/pos/sales.
 * Shared with the offline outbox so a queued sale replays the exact online contract.
 */
export function buildCheckoutSalePayload(body: CheckoutSaleRequest): Record<string, unknown> {
  const validated = checkoutSaleRequestSchema.parse(body);
  const payload: Record<string, unknown> = {
    lines: serializeLines(validated.lines),
    paymentMethod: validated.paymentMethod,
    saleId: validated.saleId,
    shiftId: validated.shiftId,
  };

  if (validated.paymentMethod === "Cash") {
    payload.amountTendered = validated.amountTendered ?? 0;
  }

  const normalizedReference = normalizeCheckoutPaymentReference(
    validated.paymentMethod,
    validated.gCashReference,
  );
  if (normalizedReference) {
    payload.gCashReference = normalizedReference;
  }

  if (validated.customerId) {
    payload.customerId = validated.customerId;
  }
  if (validated.paymentMethod === "Utang" && validated.dueDate) {
    payload.dueDate = validated.dueDate;
  }
  if (validated.buyerPartyKind) {
    payload.buyerPartyKind = validated.buyerPartyKind;
  }
  if (validated.buyerDisplayNameSnapshot) {
    payload.buyerDisplayNameSnapshot = validated.buyerDisplayNameSnapshot;
  }
  if (validated.buyerPersonalPublicUserId) {
    payload.buyerPersonalPublicUserId = validated.buyerPersonalPublicUserId;
  }
  if (validated.buyerOrganizationId) {
    payload.buyerOrganizationId = validated.buyerOrganizationId;
  }
  if (validated.buyerPublicOrganizationId) {
    payload.buyerPublicOrganizationId = validated.buyerPublicOrganizationId;
  }
  if (validated.buyerConnectionId) {
    payload.buyerConnectionId = validated.buyerConnectionId;
  }

  const discounts = serializeDiscounts(validated.discounts);
  if (discounts) {
    payload.discounts = discounts;
  }

  const priceOverrides = serializePriceOverrides(validated.priceOverrides);
  if (priceOverrides) {
    payload.priceOverrides = priceOverrides;
  }

  if (validated.quotationId) {
    payload.quotationId = validated.quotationId;
  }

  return payload;
}

export type CheckoutSaleHttpOutcome = "created" | "replayed";

export type CheckoutSaleSubmissionResult = {
  sale: PosSaleDto;
  status: number;
  outcome: CheckoutSaleHttpOutcome;
};

export type CheckoutSaleDispatchGuard = {
  expectedSessionEpoch?: number;
  expectedAccessToken?: string | null;
  beforeDispatch?: () => void;
  onDispatch?: () => void;
};

export async function checkoutSaleWithOutcome(
  workspace: PosWorkspaceScope,
  body: CheckoutSaleRequest,
  options?: {
    signal?: AbortSignal;
    guard?: CheckoutSaleDispatchGuard;
  },
): Promise<CheckoutSaleSubmissionResult> {
  const validated = checkoutSaleRequestSchema.parse(body);
  const payload = buildCheckoutSalePayload(validated);
  const payloadJson = JSON.stringify(payload);
  options?.guard?.beforeDispatch?.();
  const headers = await buildPosMutationIdempotencyHeaders(
    validated.saleId,
    payloadJson,
    OFFLINE_OPERATION_TYPES.SaleCheckout,
  );

  const response = await posRequestWithStatus<unknown>({
    method: "POST",
    workspace,
    signal: options?.signal,
    path: SALES_PATH,
    body: payload,
    headers,
    expectedSessionEpoch: options?.guard?.expectedSessionEpoch,
    expectedAccessToken: options?.guard?.expectedAccessToken,
    beforeDispatch: options?.guard?.beforeDispatch,
    onDispatch: options?.guard?.onDispatch,
  });
  return {
    sale: parseSale(response.data),
    status: response.status,
    outcome: response.status === 201 ? "created" : "replayed",
  };
}

/**
 * Online checkout for Cash / ManualGCash / Utang.
 * Omit snapshot fields; server prices from live catalog.
 * Optional commercial discount intents (RMAP-11b) — server recomputes all money.
 * Optional priceOverrides (RMAP-12b) — server applies before discounts; never mutates catalog.
 * Never send Card or provider GCash from this client.
 * Sends sale idempotency headers keyed on saleId so an online retry and a replayed
 * offline queued sale collapse to one recorded sale.
 */
export async function checkoutSale(
  workspace: PosWorkspaceScope,
  body: CheckoutSaleRequest,
  signal?: AbortSignal,
): Promise<PosSaleDto> {
  const result = await checkoutSaleWithOutcome(workspace, body, { signal });
  return result.sale;
}

/**
 * Non-persisting authoritative checkout quote (RMAP-B03 / RMAP-11b / RMAP-12b).
 * Never mutates UnitPrice client-side; never treats quote as authorization to record.
 */
export async function quoteSale(
  workspace: PosWorkspaceScope,
  body: QuoteSaleRequest,
  signal?: AbortSignal,
): Promise<PosSaleQuoteDto> {
  const validated = quoteSaleRequestSchema.parse(body);
  const payload: Record<string, unknown> = {
    lines: serializeLines(validated.lines),
    paymentMethod: validated.paymentMethod ?? "Cash",
  };
  if (validated.amountTendered !== undefined) {
    payload.amountTendered = validated.amountTendered;
  }
  if (validated.customerId) {
    payload.customerId = validated.customerId;
  }
  const discounts = serializeDiscounts(validated.discounts);
  if (discounts) {
    payload.discounts = discounts;
  }
  const priceOverrides = serializePriceOverrides(validated.priceOverrides);
  if (priceOverrides) {
    payload.priceOverrides = priceOverrides;
  }

  const raw = await posRequest<unknown>({
    method: "POST",
    workspace,
    signal,
    path: QUOTE_PATH,
    body: payload,
  });
  return posSaleQuoteDtoSchema.parse(raw);
}

export async function getSale(
  workspace: PosWorkspaceScope,
  saleId: string,
  signal?: AbortSignal,
): Promise<PosSaleDto> {
  const raw = await posRequest<unknown>({
    method: "GET",
    workspace,
    signal,
    path: `${SALES_PATH}/${saleId}`,
  });
  return parseSale(raw);
}

export async function listSales(
  workspace: PosWorkspaceScope,
  options: {
    status?: string;
    paymentMethod?: string;
    fromDate?: string;
    toDate?: string;
    saleNumber?: string;
    registerId?: string;
    cashierShiftId?: string;
    shiftId?: string;
    actorId?: string;
    recordedBy?: string;
    branchId?: string;
    page?: number;
    pageSize?: number;
  } = {},
  signal?: AbortSignal,
): Promise<PosSalePagedResult> {
  const raw = await posRequest<unknown>({
    method: "GET",
    workspace,
    signal,
    path: appendQuery(SALES_PATH, {
      status: options.status,
      paymentMethod: options.paymentMethod,
      fromDate: options.fromDate,
      toDate: options.toDate,
      saleNumber: options.saleNumber,
      registerId: options.registerId,
      cashierShiftId: options.cashierShiftId,
      shiftId: options.shiftId,
      actorId: options.actorId,
      recordedBy: options.recordedBy,
      branchId: options.branchId,
      page: options.page ?? 1,
      pageSize: options.pageSize ?? 20,
    }),
  });
  return posSalePagedResultSchema.parse(raw);
}

/** POST /api/v1/pos/sales/{saleId}/void — Owner/Admin/Manager (VoidSale). */
export async function voidSale(
  workspace: PosWorkspaceScope,
  saleId: string,
  body: VoidSaleRequest,
  signal?: AbortSignal,
): Promise<PosSaleDto> {
  const validated = voidSaleRequestSchema.parse(body);
  const raw = await posRequest<unknown>({
    method: "POST",
    workspace,
    signal,
    path: `${SALES_PATH}/${saleId}/void`,
    body: { reason: validated.reason.trim() },
  });
  return parseSale(raw);
}

/** User-facing payment label — never show ManualGCash / ManualMaya to operators. */
export function formatPaymentMethodLabel(paymentMethod: string): string {
  if (paymentMethod === "ManualGCash") {
    return "GCash";
  }
  if (paymentMethod === "ManualMaya") {
    return "Maya";
  }
  if (paymentMethod === "BankTransfer") {
    return "Bank transfer";
  }
  return paymentMethod;
}
