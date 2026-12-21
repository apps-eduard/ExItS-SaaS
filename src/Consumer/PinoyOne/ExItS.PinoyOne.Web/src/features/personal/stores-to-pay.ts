import { listLinkedMerchants } from "@/api/platform/linked-merchants-client";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import { getLinkedCustomerStatement } from "@/api/products/pos/pos-linked-customers-client";
import { selectCanonicalLinkedMerchantPerStore } from "@/features/customer-ordering/select-canonical-linked-merchant";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import {
  aggregateStoresToPayFinancial,
  type StoresToPayFinancialAggregate,
} from "@/features/personal/stores-to-pay-financial";

/** How many store rows to show on Personal Home. */
export const STORES_TO_PAY_PREVIEW_LIMIT = 2;

/** Cap concurrent statement fetches on Home (avoids N+1 blow-up). */
export const STORES_TO_PAY_FETCH_CAP = 10;

export type StoreToPayRow = {
  organizationId: string;
  businessCustomerId: string;
  displayName: string;
  outstandingBalance: number;
  currency: string;
  href: string;
};

export type StoresToPayPreview = {
  storeCount: number;
  /** Linked stores with outstanding balance > 0 among successfully loaded statements. */
  activeCount: number;
  preview: StoreToPayRow[];
  /** True when buyer token failed or every statement fetch failed while stores exist. */
  statementsUnavailable: boolean;
  /** True when at least one statement fetch failed (partial Home projection). */
  statementsPartial: boolean;
  /** Client aggregate from loaded statements — unpaid order count remains null (no API). */
  financial: StoresToPayFinancialAggregate;
};

type StatementRow = StoreToPayRow & {
  creditStatus: string | null;
  creditLimit: number | null;
  availableCredit: number;
  pendingOnlineUtangCommitment: number;
};

/**
 * Personal Home projection: linked Organization/Business Utang owed by the Personal user.
 * Isolated from P2P Personal Tracker balances.
 */
export async function loadStoresToPayPreview(
  signal?: AbortSignal,
): Promise<StoresToPayPreview> {
  const page = await listLinkedMerchants(1, 50, signal);
  const stores = selectCanonicalLinkedMerchantPerStore(page.items);
  const storeCount = stores.length;

  if (stores.length === 0) {
    return {
      storeCount: 0,
      activeCount: 0,
      preview: [],
      statementsUnavailable: false,
      statementsPartial: false,
      financial: aggregateStoresToPayFinancial([]),
    };
  }

  const token = await ensurePersonalBuyerPosToken();
  if (!token.ok) {
    return {
      storeCount,
      activeCount: 0,
      preview: [],
      statementsUnavailable: true,
      statementsPartial: false,
      financial: aggregateStoresToPayFinancial([], { statementsUnavailable: true }),
    };
  }

  const merchants = stores.slice(0, STORES_TO_PAY_FETCH_CAP);
  const settled = await Promise.allSettled(
    merchants.map(async (merchant) => {
      const statement = await getLinkedCustomerStatement(
        merchant.organizationId,
        merchant.businessCustomerId,
        { signal },
      );
      const displayName =
        personalStoreDisplayName(merchant.organizationDisplayName) ||
        personalStoreDisplayName(statement.merchantDisplayName) ||
        "Store";
      return {
        organizationId: merchant.organizationId,
        businessCustomerId: merchant.businessCustomerId,
        displayName,
        outstandingBalance: statement.outstandingBalance,
        currency: statement.currency || "PHP",
        href: `/personal/linked-merchants/${merchant.organizationId}/${merchant.businessCustomerId}`,
        creditStatus: statement.creditStatus ?? null,
        creditLimit: statement.creditLimit ?? null,
        availableCredit: statement.availableCredit ?? 0,
        pendingOnlineUtangCommitment: statement.pendingOnlineUtangCommitment ?? 0,
      } satisfies StatementRow;
    }),
  );

  const fulfilled = settled
    .filter((result): result is PromiseFulfilledResult<StatementRow> => result.status === "fulfilled")
    .map((result) => result.value);

  const rejectedCount = settled.length - fulfilled.length;
  const statementsPartial = rejectedCount > 0;
  const statementsUnavailable = fulfilled.length === 0;

  const withBalance = fulfilled
    .filter((row) => row.outstandingBalance > 0)
    .sort((a, b) => b.outstandingBalance - a.outstandingBalance);

  const financial = statementsUnavailable
    ? aggregateStoresToPayFinancial([], { statementsUnavailable: true })
    : aggregateStoresToPayFinancial(fulfilled);

  return {
    storeCount,
    activeCount: withBalance.length,
    preview: withBalance.slice(0, STORES_TO_PAY_PREVIEW_LIMIT),
    statementsUnavailable,
    statementsPartial,
    financial,
  };
}
