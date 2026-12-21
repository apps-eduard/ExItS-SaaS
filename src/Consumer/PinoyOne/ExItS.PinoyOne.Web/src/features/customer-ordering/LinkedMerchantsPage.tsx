import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Link2, RefreshCw, Users } from "lucide-react";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import { listLinkedMerchants } from "@/api/platform/linked-merchants-client";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Button } from "@/components/shadcn/button";
import { LinkedMerchantsListSection } from "@/features/customer-ordering/LinkedMerchantsListSection";
import { useLinkedMerchantsOrderingProbes } from "@/features/customer-ordering/useLinkedMerchantsOrderingProbes";
import { selectCanonicalLinkedMerchantPerStore } from "@/features/customer-ordering/select-canonical-linked-merchant";
import { useI18n } from "@/i18n/I18nProvider";

const MERCHANTS_PAGE_SIZE = 50;

/** Stores tab panel — chrome (title / Navigation Tabs) owned by PersonalCommerceLayout. */
export function LinkedMerchantsPage() {
  const { t } = useI18n();
  const [buyerTokenReady, setBuyerTokenReady] = useState(false);
  const query = useInfiniteQuery({
    queryKey: ["personal", "linked-merchants"],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => listLinkedMerchants(pageParam, MERCHANTS_PAGE_SIZE, signal),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.pageSize;
      return loaded < lastPage.totalCount ? lastPage.page + 1 : undefined;
    },
  });

  useEffect(() => {
    let cancelled = false;
    void ensurePersonalBuyerPosToken().then((result) => {
      if (!cancelled) {
        setBuyerTokenReady(result.ok);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const items = selectCanonicalLinkedMerchantPerStore(
    query.data?.pages.flatMap((page) => page.items) ?? [],
  );
  const probeTargets = useMemo(
    () =>
      items.map((merchant) => ({
        organizationId: merchant.organizationId,
        platformBusinessCustomerId: merchant.businessCustomerId,
      })),
    [items],
  );
  const { byOrganizationId } = useLinkedMerchantsOrderingProbes(
    probeTargets,
    buyerTokenReady && items.length > 0,
  );

  const rows = useMemo(
    () =>
      items.map((merchant) => ({
        merchant,
        ordering:
          byOrganizationId.get(merchant.organizationId) ?? {
            canCustomerOrder: false,
            canCustomerDelivery: false,
            pending: true,
            resolved: false,
          },
      })),
    [byOrganizationId, items],
  );

  if (query.isLoading) {
    return (
      <div className="flex min-w-0 flex-col" data-testid="linked-merchants-page">
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="linked-merchants-page"
      >
        <ErrorState
          title={t("orders.error")}
          detail={query.error instanceof Error ? query.error.message : t("error.detail")}
        />
        <Button
          type="button"
          variant="outline"
          tone="neutral"
          className="w-fit gap-2"
          data-testid="linked-merchants-retry"
          onClick={() => void query.refetch()}
        >
          <RefreshCw className="size-4 shrink-0" aria-hidden />
          {t("orders.retry")}
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="linked-merchants-page"
      >
        <EmptyState
          appearance="clean"
          align="center"
          icon={<Users aria-hidden />}
          title={t("personal.merchantsEmptyTitle")}
          detail={t("personal.merchantsEmptyDetail")}
          testId="linked-merchants-empty"
        />
        <Button
          asChild
          variant="solid"
          tone="primary"
          className="w-full gap-2"
          data-testid="open-customer-links-empty"
        >
          <Link to="/personal/customer-links">
            <Link2 className="size-4 shrink-0" aria-hidden />
            {t("personal.customerLinks.title")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      className="flex min-w-0 flex-col"
      data-testid="linked-merchants-page"
      data-design="responsive-records"
    >
      <LinkedMerchantsListSection
        rows={rows}
        hasNextPage={Boolean(query.hasNextPage)}
        isFetchingNextPage={query.isFetchingNextPage}
        onLoadMore={() => void query.fetchNextPage()}
      />
    </div>
  );
}
