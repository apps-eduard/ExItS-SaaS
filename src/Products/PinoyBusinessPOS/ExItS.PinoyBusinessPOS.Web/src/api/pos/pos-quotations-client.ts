import { z } from "zod";
import type { PosWorkspaceScope } from "@/api/pos/pos-http";
import { posRequest } from "@/api/pos/pos-http";

const PATH = "/api/v1/pos/quotations";

const guidSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/);

function pick(raw: Record<string, unknown>, camel: string, pascal: string): unknown {
  return raw[camel] ?? raw[pascal];
}

export const quotationLineSchema = z.object({
  lineId: guidSchema,
  productId: guidSchema,
  lineNumber: z.number(),
  nameSnapshot: z.string().nullable().optional(),
  skuSnapshot: z.string().nullable().optional(),
  uomSnapshot: z.string().nullable().optional(),
  quantity: z.number(),
  unitPrice: z.number(),
  discountAmount: z.number().nullable().optional(),
  lineTotal: z.number(),
});

export const quotationSchema = z.object({
  quotationId: guidSchema,
  organizationId: guidSchema,
  quotationNumber: z.string().nullable().optional(),
  status: z.string(),
  customerId: guidSchema,
  customerDisplayName: z.string(),
  customerMobileNumber: z.string().nullable().optional(),
  customerAddress: z.string().nullable().optional(),
  customerNotes: z.string().nullable().optional(),
  branchId: guidSchema,
  preparedBy: guidSchema,
  validUntil: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  terms: z.string().nullable().optional(),
  convertedSaleId: guidSchema.nullable().optional(),
  isCustomerVisible: z.boolean().optional().default(false),
  issuedAtUtc: z.string().nullable().optional(),
  createdAtUtc: z.string(),
  updatedAtUtc: z.string(),
  subtotal: z.number(),
  lines: z.array(quotationLineSchema),
});

export const quotationPagedSchema = z.object({
  items: z.array(quotationSchema),
  totalCount: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export type PosQuotation = z.infer<typeof quotationSchema>;
export type PosQuotationLine = z.infer<typeof quotationLineSchema>;
export type PosQuotationPaged = z.infer<typeof quotationPagedSchema>;

export type CreateQuotationLineInput = {
  productId: string;
  quantity: number;
  unitPrice: number;
  discountAmount?: number | null;
};

export type CreateQuotationInput = {
  customerId: string;
  branchId: string;
  lines: CreateQuotationLineInput[];
  validUntil?: string | null;
  reference?: string | null;
  notes?: string | null;
  terms?: string | null;
  quotationId?: string;
  isCustomerVisible?: boolean;
};

export type UpdateQuotationInput = CreateQuotationInput & {
  expectedUpdatedAtUtc: string;
};

function normalizeLine(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const r = raw as Record<string, unknown>;
  return {
    lineId: pick(r, "lineId", "LineId"),
    productId: pick(r, "productId", "ProductId"),
    lineNumber: pick(r, "lineNumber", "LineNumber"),
    nameSnapshot: pick(r, "nameSnapshot", "NameSnapshot") ?? null,
    skuSnapshot: pick(r, "skuSnapshot", "SkuSnapshot") ?? null,
    uomSnapshot: pick(r, "uomSnapshot", "UomSnapshot") ?? null,
    quantity: pick(r, "quantity", "Quantity"),
    unitPrice: pick(r, "unitPrice", "UnitPrice"),
    discountAmount: pick(r, "discountAmount", "DiscountAmount") ?? null,
    lineTotal: pick(r, "lineTotal", "LineTotal"),
  };
}

function normalizeQuotation(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const r = raw as Record<string, unknown>;
  const lines = ((pick(r, "lines", "Lines") as unknown[]) ?? []).map(normalizeLine);
  return {
    quotationId: pick(r, "quotationId", "QuotationId"),
    organizationId: pick(r, "organizationId", "OrganizationId"),
    quotationNumber: pick(r, "quotationNumber", "QuotationNumber") ?? null,
    status: pick(r, "status", "Status"),
    customerId: pick(r, "customerId", "CustomerId"),
    customerDisplayName: pick(r, "customerDisplayName", "CustomerDisplayName") ?? "",
    customerMobileNumber: pick(r, "customerMobileNumber", "CustomerMobileNumber") ?? null,
    customerAddress: pick(r, "customerAddress", "CustomerAddress") ?? null,
    customerNotes: pick(r, "customerNotes", "CustomerNotes") ?? null,
    branchId: pick(r, "branchId", "BranchId"),
    preparedBy: pick(r, "preparedBy", "PreparedBy"),
    validUntil: pick(r, "validUntil", "ValidUntil") ?? null,
    reference: pick(r, "reference", "Reference") ?? null,
    notes: pick(r, "notes", "Notes") ?? null,
    terms: pick(r, "terms", "Terms") ?? null,
    convertedSaleId: pick(r, "convertedSaleId", "ConvertedSaleId") ?? null,
    isCustomerVisible: pick(r, "isCustomerVisible", "IsCustomerVisible") ?? false,
    issuedAtUtc: pick(r, "issuedAtUtc", "IssuedAtUtc") ?? null,
    createdAtUtc: pick(r, "createdAtUtc", "CreatedAtUtc"),
    updatedAtUtc: pick(r, "updatedAtUtc", "UpdatedAtUtc"),
    subtotal: pick(r, "subtotal", "Subtotal"),
    lines,
  };
}

function normalizePaged(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const r = raw as Record<string, unknown>;
  const items = ((pick(r, "items", "Items") as unknown[]) ?? []).map(normalizeQuotation);
  return {
    items,
    totalCount: pick(r, "totalCount", "TotalCount") ?? items.length,
    page: pick(r, "page", "Page") ?? 1,
    pageSize: pick(r, "pageSize", "PageSize") ?? items.length,
  };
}

export async function listQuotations(
  workspace: PosWorkspaceScope,
  params: { status?: string; page?: number; pageSize?: number } = {},
  signal?: AbortSignal,
): Promise<PosQuotationPaged> {
  const search = new URLSearchParams();
  if (params.status) search.set("status", params.status);
  if (params.page != null) search.set("page", String(params.page));
  if (params.pageSize != null) search.set("pageSize", String(params.pageSize));
  const qs = search.toString();
  const raw = await posRequest<unknown>({
    method: "GET",
    workspace,
    signal,
    path: qs ? `${PATH}?${qs}` : PATH,
  });
  return quotationPagedSchema.parse(normalizePaged(raw));
}

export async function getQuotation(
  workspace: PosWorkspaceScope,
  quotationId: string,
  signal?: AbortSignal,
): Promise<PosQuotation> {
  const raw = await posRequest<unknown>({
    method: "GET",
    workspace,
    signal,
    path: `${PATH}/${quotationId}`,
  });
  return quotationSchema.parse(normalizeQuotation(raw));
}

export async function createQuotation(
  workspace: PosWorkspaceScope,
  input: CreateQuotationInput,
  signal?: AbortSignal,
): Promise<PosQuotation> {
  const raw = await posRequest<unknown>({
    method: "POST",
    workspace,
    signal,
    path: PATH,
    body: input,
  });
  return quotationSchema.parse(normalizeQuotation(raw));
}

export async function updateQuotation(
  workspace: PosWorkspaceScope,
  quotationId: string,
  input: UpdateQuotationInput,
  signal?: AbortSignal,
): Promise<PosQuotation> {
  const raw = await posRequest<unknown>({
    method: "PUT",
    workspace,
    signal,
    path: `${PATH}/${quotationId}`,
    body: input,
  });
  return quotationSchema.parse(normalizeQuotation(raw));
}

export async function issueQuotation(
  workspace: PosWorkspaceScope,
  quotationId: string,
  signal?: AbortSignal,
): Promise<PosQuotation> {
  const raw = await posRequest<unknown>({
    method: "POST",
    workspace,
    signal,
    path: `${PATH}/${quotationId}/issue`,
  });
  return quotationSchema.parse(normalizeQuotation(raw));
}

export async function cancelQuotation(
  workspace: PosWorkspaceScope,
  quotationId: string,
  signal?: AbortSignal,
): Promise<PosQuotation> {
  const raw = await posRequest<unknown>({
    method: "POST",
    workspace,
    signal,
    path: `${PATH}/${quotationId}/cancel`,
  });
  return quotationSchema.parse(normalizeQuotation(raw));
}

export const PENDING_QUOTATION_CONVERT_KEY = "exits.pos.pending-quotation-convert.v1";

export type PendingQuotationConvertScope = {
  userId: string;
  organizationId: string;
  branchId: string;
};

export type PendingQuotationConvert = PendingQuotationConvertScope & {
  quotationId: string;
  customerId: string;
  customerDisplayName?: string;
  cartInstanceId?: string | null;
  seeded?: boolean;
  lines: Array<{ productId: string; quantity: number; unitPrice: number; name?: string }>;
};

type StoredPendingQuotationConvert = PendingQuotationConvertScope & {
  version: 2;
  quotationId: string;
  customerId: string;
  cartInstanceId: string | null;
  seeded: boolean;
  lines: Array<{ productId: string; quantity: number; unitPrice: number }>;
};

let inMemoryPendingQuotationCustomer: {
  scopeKey: string;
  quotationId: string;
  customerDisplayName: string;
} | null = null;

function pendingQuotationScopeKey(scope: PendingQuotationConvertScope): string {
  return `${scope.userId}|${scope.organizationId}|${scope.branchId}`;
}

function isValidStoredPendingQuotation(value: unknown): value is StoredPendingQuotationConvert {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Partial<StoredPendingQuotationConvert>;
  return (
    candidate.version === 2 &&
    typeof candidate.userId === "string" &&
    candidate.userId.length > 0 &&
    typeof candidate.organizationId === "string" &&
    candidate.organizationId.length > 0 &&
    typeof candidate.branchId === "string" &&
    candidate.branchId.length > 0 &&
    typeof candidate.quotationId === "string" &&
    candidate.quotationId.length > 0 &&
    typeof candidate.customerId === "string" &&
    candidate.customerId.length > 0 &&
    (candidate.cartInstanceId === null || typeof candidate.cartInstanceId === "string") &&
    typeof candidate.seeded === "boolean" &&
    Array.isArray(candidate.lines)
  );
}

export function writePendingQuotationConvert(payload: PendingQuotationConvert): void {
  if (
    !payload.userId ||
    !payload.organizationId ||
    !payload.branchId ||
    !payload.quotationId ||
    !payload.customerId
  ) {
    clearPendingQuotationConvert();
    return;
  }
  const stored: StoredPendingQuotationConvert = {
    version: 2,
    userId: payload.userId,
    organizationId: payload.organizationId,
    branchId: payload.branchId,
    quotationId: payload.quotationId,
    customerId: payload.customerId,
    cartInstanceId: payload.cartInstanceId ?? null,
    seeded: payload.seeded ?? false,
    lines: payload.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    })),
  };
  inMemoryPendingQuotationCustomer =
    typeof payload.customerDisplayName === "string" && payload.customerDisplayName.trim().length > 0
      ? {
          scopeKey: pendingQuotationScopeKey(payload),
          quotationId: payload.quotationId,
          customerDisplayName: payload.customerDisplayName,
        }
      : null;
  try {
    sessionStorage.setItem(PENDING_QUOTATION_CONVERT_KEY, JSON.stringify(stored));
  } catch {
    // Ignore storage write errors in restricted browsing contexts.
  }
}

export function readPendingQuotationConvert(
  expectedScope?: PendingQuotationConvertScope | null,
  expectedCartInstanceId?: string | null,
): PendingQuotationConvert | null {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(PENDING_QUOTATION_CONVERT_KEY);
  } catch {
    return null;
  }
  if (!raw) {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    clearPendingQuotationConvert();
    return null;
  }
  if (!isValidStoredPendingQuotation(parsed)) {
    clearPendingQuotationConvert();
    return null;
  }
  if (expectedScope !== undefined) {
    if (
      !expectedScope ||
      parsed.userId !== expectedScope.userId ||
      parsed.organizationId !== expectedScope.organizationId ||
      parsed.branchId !== expectedScope.branchId
    ) {
      clearPendingQuotationConvert();
      return null;
    }
  }
  if (
    expectedCartInstanceId !== undefined &&
    parsed.cartInstanceId !== null &&
    parsed.cartInstanceId !== expectedCartInstanceId
  ) {
    clearPendingQuotationConvert();
    return null;
  }
  const scopeKey = pendingQuotationScopeKey(parsed);
  const customerDisplayName =
    inMemoryPendingQuotationCustomer &&
    inMemoryPendingQuotationCustomer.scopeKey === scopeKey &&
    inMemoryPendingQuotationCustomer.quotationId === parsed.quotationId
      ? inMemoryPendingQuotationCustomer.customerDisplayName
      : undefined;
  return {
    userId: parsed.userId,
    organizationId: parsed.organizationId,
    branchId: parsed.branchId,
    quotationId: parsed.quotationId,
    customerId: parsed.customerId,
    customerDisplayName,
    cartInstanceId: parsed.cartInstanceId,
    seeded: parsed.seeded,
    lines: parsed.lines,
  };
}

export function consumePendingQuotationSeed(
  expectedScope: PendingQuotationConvertScope,
): PendingQuotationConvert | null {
  const pending = readPendingQuotationConvert(expectedScope);
  if (!pending || pending.seeded || pending.lines.length === 0) {
    return null;
  }
  writePendingQuotationConvert({
    ...pending,
    seeded: true,
  });
  return {
    ...pending,
    seeded: true,
  };
}

export function bindPendingQuotationCartInstance(
  expectedScope: PendingQuotationConvertScope,
  quotationId: string,
  cartInstanceId: string,
): boolean {
  const pending = readPendingQuotationConvert(expectedScope);
  if (!pending || pending.quotationId !== quotationId) {
    return false;
  }
  writePendingQuotationConvert({
    ...pending,
    seeded: true,
    cartInstanceId,
  });
  return true;
}

export function clearPendingQuotationConvert(): void {
  inMemoryPendingQuotationCustomer = null;
  try {
    sessionStorage.removeItem(PENDING_QUOTATION_CONVERT_KEY);
  } catch {
    // Ignore storage removal errors in restricted browsing contexts.
  }
}
