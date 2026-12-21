import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  HandCoins,
  Store,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  listPersonalProductAffiliations,
  type PersonalProductAffiliationDto,
} from "@/api/platform/product-affiliations-client";
import { POS_PRODUCT_CODE } from "@/api/platform/browser-session";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { PageHeader } from "@/components/exits/PageHeader";
import { StatusChip, type StatusChipTone } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import {
  resolveProductPortfolioCapability,
} from "@/features/personal/businesses/product-portfolio-capability";
import type { CardTitleIconTone } from "@/design-system/locks/card-title-icon-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useEnterBusiness } from "@/business-handoff/use-switch-to-business";
import { cn } from "@/lib/cn";
import "@/features/personal/personal-notifications-ui.css";
import "@/features/personal/subscriptions/personal-subscriptions.css";

export const PERSONAL_PRODUCT_AFFILIATIONS_QUERY_KEY = ["personal", "product-affiliations"] as const;

function formatTrialEnd(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString();
}

function subscriptionStatusTone(status: string | null | undefined): StatusChipTone {
  const normalized = (status ?? "").trim().toLowerCase();
  if (normalized === "active") return "success";
  if (normalized === "trialing") return "info";
  if (normalized === "past_due" || normalized === "pastdue") return "warning";
  if (normalized === "cancelled" || normalized === "canceled" || normalized === "expired") {
    return "danger";
  }
  return "neutral";
}

type ProductIdentity = {
  tone: CardTitleIconTone;
  icon: LucideIcon;
};

/**
 * Fixed product identity colors (not Preferences primary).
 * POS Teal · BNPL Orange · Loan Violet · Pawn Blue · Service Pro Rose.
 */
export function resolveProductIdentity(
  productCode: string,
  productDisplayName: string,
): ProductIdentity {
  const haystack = `${productCode} ${productDisplayName}`.toLowerCase();
  if (productCode === POS_PRODUCT_CODE || haystack.includes("business-pos") || haystack.includes("business pos")) {
    return { tone: "teal", icon: Store };
  }
  if (
    haystack.includes("buy-now") ||
    haystack.includes("buy now") ||
    haystack.includes("bnpl") ||
    haystack.includes("pay later")
  ) {
    return { tone: "orange", icon: Wallet };
  }
  if (haystack.includes("loan")) {
    return { tone: "violet", icon: HandCoins };
  }
  if (haystack.includes("pawn")) {
    return { tone: "blue", icon: Building2 };
  }
  if (haystack.includes("service")) {
    return { tone: "rose", icon: Wrench };
  }
  return { tone: "neutral", icon: BriefcaseBusiness };
}

export function PersonalProductSubscriptionsPage() {
  const { t } = useI18n();
  const { enterBusiness } = useEnterBusiness();
  const query = useQuery({
    queryKey: PERSONAL_PRODUCT_AFFILIATIONS_QUERY_KEY,
    queryFn: ({ signal }) => listPersonalProductAffiliations(signal),
  });

  const { mine, other } = useMemo(() => {
    const rows = query.data ?? [];
    return {
      mine: rows.filter((row) => Boolean(row.organizationId)),
      other: rows.filter((row) => !row.organizationId),
    };
  }, [query.data]);

  return (
    <div
      className="personal-page subscriptions-page exits-page"
      data-testid="personal-subscriptions-page"
      data-design="premium-balanced"
      data-migrated-route="personal-subscriptions"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.subscriptions.title")}
        description={t("personal.subscriptions.lede")}
        backTo={personalPageBackNav.more.to}
        backLabel={t(personalPageBackNav.more.labelKey)}
        backTestId="page-header-back-subscriptions"
      />

      {query.isLoading ? <LoadingSkeleton label={t("personal.subscriptions.title")} /> : null}
      {query.isError ? (
        <ErrorState
          title={t("personal.subscriptions.loadError")}
          detail={t("personal.subscriptions.loadError")}
        />
      ) : null}

      {query.isSuccess ? (
        <>
          <section
            className="subscriptions-section"
            data-testid="personal-subscriptions-mine"
            aria-labelledby="personal-subscriptions-mine-heading"
          >
            <h2 id="personal-subscriptions-mine-heading" className="subscriptions-section__title">
              {t("personal.subscriptions.mineSection")}
            </h2>
            {mine.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                className="personal-notifications-empty"
                icon={<Store strokeWidth={1.75} aria-hidden />}
                title={t("personal.subscriptions.noActiveSubscription")}
                detail={t("personal.subscriptions.lede")}
                testId="personal-subscriptions-mine-empty"
              />
            ) : (
              <div className="flex flex-col gap-3">
                {mine.map((row) => (
                  <SubscribedProductCard
                    key={row.productCode}
                    row={row}
                    onOpen={(organizationId) => void enterBusiness(organizationId)}
                    onManage={(organizationId) =>
                      void enterBusiness(organizationId, "/org/subscription")
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section
            className="subscriptions-section"
            data-testid="personal-subscriptions-other"
            aria-labelledby="personal-subscriptions-other-heading"
          >
            <h2 id="personal-subscriptions-other-heading" className="subscriptions-section__title">
              {t("personal.subscriptions.otherSection")}
            </h2>
            {other.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                className="personal-notifications-empty"
                icon={<BriefcaseBusiness strokeWidth={1.75} aria-hidden />}
                title={t("personal.subscriptions.otherSection")}
                detail={t("personal.subscriptions.noOrganization")}
                testId="personal-subscriptions-other-empty"
              />
            ) : (
              <ExitsCleanList ownInlineInset={false} data-testid="personal-subscriptions-other-list">
                <ExitsCleanListRows>
                  {other.map((row) => (
                    <OtherProductRow key={row.productCode} row={row} />
                  ))}
                </ExitsCleanListRows>
              </ExitsCleanList>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

function SubscribedProductCard({
  row,
  onOpen,
  onManage,
}: {
  row: PersonalProductAffiliationDto;
  onOpen: (organizationId: string) => void;
  onManage: (organizationId: string) => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const trialEnd = formatTrialEnd(row.trialEndUtc);
  const capability = resolveProductPortfolioCapability(row);
  const identity = resolveProductIdentity(row.productCode, row.productDisplayName);
  const role = row.roleDisplay?.trim() || null;

  const primaryActions: Array<{
    key: string;
    label: string;
    variant: "solid" | "soft";
    onClick: () => void;
    trailingArrow?: boolean;
    testId: string;
  }> = [];

  if (capability.canManageSubscription && row.organizationId) {
    primaryActions.push({
      key: "manage",
      label: t("personal.subscriptions.manage"),
      variant: "soft",
      onClick: () => onManage(row.organizationId!),
      testId: `subscription-manage-${row.productCode}`,
    });
  }
  if (capability.canOpenProduct && row.organizationId) {
    primaryActions.push({
      key: "open",
      label: t("personal.subscriptions.openProduct"),
      variant: "solid",
      onClick: () => onOpen(row.organizationId!),
      trailingArrow: true,
      testId: `subscription-open-${row.productCode}`,
    });
  }

  const secondaryActions: Array<{ key: string; label: string; onClick: () => void; testId: string }> =
    [];
  if (
    capability.canManageSubscription &&
    row.subscriptionStatus === "Trialing" &&
    capability.choosePlanRoute
  ) {
    secondaryActions.push({
      key: "upgrade",
      label: t("personal.subscriptions.upgrade"),
      onClick: () => navigate(capability.choosePlanRoute!),
      testId: `subscription-upgrade-${row.productCode}`,
    });
  }
  if (capability.canChoosePlan && capability.choosePlanRoute) {
    secondaryActions.push({
      key: "choose",
      label: row.subscriptionStatus
        ? t("personal.subscriptions.reactivate")
        : t("personal.subscriptions.choosePlan"),
      onClick: () => navigate(capability.choosePlanRoute!),
      testId: `subscription-choose-${row.productCode}`,
    });
  }
  if (capability.canStartBusiness && capability.startRoute) {
    secondaryActions.push({
      key: "start",
      label: t("personal.subscriptions.getStarted"),
      onClick: () => navigate(capability.startRoute!),
      testId: `subscription-start-${row.productCode}`,
    });
  }

  return (
    <article
      className="subscriptions-card exits-animate-panel"
      data-shell="premium"
      data-testid={`product-affiliation-${row.productCode}`}
      data-ready={capability.availability === "ready" ? "true" : "false"}
    >
      <div className="subscriptions-card__head">
        <ExitsCardTitleIcon
          icon={identity.icon}
          tone={identity.tone}
          className="subscriptions-product-icon subscriptions-product-icon--lg"
          data-testid={`subscription-product-icon-${row.productCode}`}
        />
        <div className="subscriptions-card__copy">
          <h3 className="subscriptions-card__org">
            {row.organizationDisplayName || row.productDisplayName}
          </h3>
          {row.organizationDisplayName ? (
            <p className="subscriptions-card__product">{row.productDisplayName}</p>
          ) : null}
        </div>
        {row.subscriptionStatus ? (
          <span className="subscriptions-card__status">
            <StatusChip
              tone={subscriptionStatusTone(row.subscriptionStatus)}
              appearance="soft"
              shape="soft"
            >
              {row.subscriptionStatus}
            </StatusChip>
          </span>
        ) : (
          <span className="subscriptions-card__status">
            <StatusChip tone="neutral" appearance="soft" shape="soft">
              {t("personal.subscriptions.noActiveSubscription")}
            </StatusChip>
          </span>
        )}
      </div>

      <div className="subscriptions-card__facts">
        {row.planDisplayName ? (
          <div className="subscriptions-card__fact">
            <span className="subscriptions-card__fact-label">
              {t("personal.subscriptions.plan")}
            </span>
            <span className="subscriptions-card__fact-value">
              <StatusChip
                appearance="soft"
                shape="soft"
                className="subscriptions-plan-chip"
                data-testid={`subscription-plan-${row.productCode}`}
              >
                {row.planDisplayName}
              </StatusChip>
            </span>
          </div>
        ) : null}
        {role ? (
          <div className="subscriptions-card__fact">
            <span className="subscriptions-card__fact-label">
              {t("personal.subscriptions.role")}
            </span>
            <span className="subscriptions-card__fact-value">{role}</span>
          </div>
        ) : null}
        {row.subscriptionStatus === "Trialing" && trialEnd ? (
          <div className="subscriptions-card__fact">
            <span className="subscriptions-card__fact-label">
              {t("personal.subscriptions.trialEnds").replace("{date}", trialEnd)}
            </span>
          </div>
        ) : null}
      </div>

      {primaryActions.length > 0 ? (
        <div
          className={cn(
            "subscriptions-card__actions",
            primaryActions.length === 1 && "subscriptions-card__actions--single",
          )}
        >
          {primaryActions.map((action) => (
            <Button
              key={action.key}
              type="button"
              variant={action.variant}
              tone="primary"
              size="md"
              shape="auto"
              className="w-full"
              data-testid={action.testId}
              onClick={action.onClick}
            >
              {action.label}
              {action.trailingArrow ? (
                <ChevronRight className="size-4 shrink-0" aria-hidden />
              ) : null}
            </Button>
          ))}
        </div>
      ) : null}

      {secondaryActions.length > 0 ? (
        <div className="subscriptions-card__actions subscriptions-card__actions--stack">
          {secondaryActions.map((action) => (
            <Button
              key={action.key}
              type="button"
              variant="soft"
              tone="primary"
              size="md"
              shape="auto"
              className="w-full"
              data-testid={action.testId}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function OtherProductRow({ row }: { row: PersonalProductAffiliationDto }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const capability = resolveProductPortfolioCapability(row);
  const identity = resolveProductIdentity(row.productCode, row.productDisplayName);

  return (
    <ExitsCleanListRow
      className="flex w-full items-center gap-3"
      data-testid={`product-affiliation-${row.productCode}`}
    >
      <ExitsCardTitleIcon
        icon={identity.icon}
        tone={identity.tone}
        className="subscriptions-product-icon subscriptions-product-icon--md"
        data-testid={`subscription-product-icon-${row.productCode}`}
      />
      <ExitsCleanListRowMain
        title={row.productDisplayName}
        meta={
          <p className="subscriptions-other-meta">
            {t("personal.subscriptions.noOrganization")}
          </p>
        }
      />
      {capability.canStartBusiness && capability.startRoute ? (
        <ExitsCleanListRowTrailing>
          <Button
            type="button"
            variant="soft"
            tone="primary"
            size="sm"
            shape="auto"
            data-testid={`subscription-start-${row.productCode}`}
            onClick={() => navigate(capability.startRoute!)}
          >
            {t("personal.subscriptions.getStarted")}
          </Button>
        </ExitsCleanListRowTrailing>
      ) : null}
    </ExitsCleanListRow>
  );
}
