import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Building2, ChevronRight } from "lucide-react";
import {
  listPersonalProductAffiliations,
  type PersonalProductAffiliationDto,
} from "@/api/platform/product-affiliations-client";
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
  ownsProductOrganization,
  resolveProductPortfolioCapability,
} from "@/features/personal/businesses/product-portfolio-capability";
import {
  PERSONAL_PRODUCT_AFFILIATIONS_QUERY_KEY,
  resolveProductIdentity,
} from "@/features/personal/subscriptions/PersonalProductSubscriptionsPage";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useEnterBusiness } from "@/business-handoff/use-switch-to-business";
import { cn } from "@/lib/cn";
import "@/features/personal/personal-notifications-ui.css";
import "@/features/personal/subscriptions/personal-subscriptions.css";
import "@/features/personal/businesses/personal-businesses.css";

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

/**
 * Your Businesses — product portfolio (open / start / plan / coming soon).
 * Card chrome + product identity aligned with Subscriptions; purpose stays ownership switching.
 */
export function PersonalBusinessesPage() {
  const { t } = useI18n();
  const { enterBusiness, entering } = useEnterBusiness();
  const query = useQuery({
    queryKey: PERSONAL_PRODUCT_AFFILIATIONS_QUERY_KEY,
    queryFn: ({ signal }) => listPersonalProductAffiliations(signal),
  });

  const { owned, available } = useMemo(() => {
    const rows = query.data ?? [];
    return {
      owned: rows.filter((row) => Boolean(row.organizationId)),
      available: rows.filter((row) => !row.organizationId),
    };
  }, [query.data]);

  return (
    <div
      className="personal-page businesses-page exits-page"
      data-testid="personal-businesses-page"
      data-design="premium-balanced"
      data-migrated-route="personal-businesses"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.businesses.title")}
        description={t("personal.businesses.lede")}
        backTo={personalPageBackNav.more.to}
        backLabel={t(personalPageBackNav.more.labelKey)}
        backTestId="page-header-back-businesses"
      />

      {query.isLoading ? <LoadingSkeleton label={t("personal.businesses.title")} /> : null}
      {query.isError ? (
        <ErrorState
          title={t("personal.businesses.unavailable")}
          detail={t("personal.businesses.unavailable")}
        />
      ) : null}

      {query.isSuccess ? (
        <>
          <section
            className="businesses-section"
            data-testid="personal-businesses-owned"
            aria-labelledby="personal-businesses-owned-heading"
          >
            <h2 id="personal-businesses-owned-heading" className="businesses-section__title">
              {t("personal.home.yourBusinesses")}
            </h2>
            {owned.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                className="personal-notifications-empty"
                icon={<Building2 strokeWidth={1.75} aria-hidden />}
                title={t("personal.businesses.noBusinessYet")}
                detail={t("personal.businesses.lede")}
                testId="personal-businesses-owned-empty"
              />
            ) : (
              <div className="flex flex-col gap-3">
                {owned.map((row) => (
                  <OwnedBusinessCard
                    key={row.productCode}
                    row={row}
                    entering={entering}
                    onOpen={(organizationId) => void enterBusiness(organizationId)}
                    onManage={(organizationId, route) => void enterBusiness(organizationId, route)}
                  />
                ))}
              </div>
            )}
          </section>

          <section
            className="businesses-section"
            data-testid="personal-businesses-available"
            aria-labelledby="personal-businesses-available-heading"
          >
            <h2 id="personal-businesses-available-heading" className="businesses-section__title">
              {t("personal.subscriptions.otherSection")}
            </h2>
            {available.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                className="personal-notifications-empty"
                icon={<BriefcaseBusiness strokeWidth={1.75} aria-hidden />}
                title={t("personal.subscriptions.otherSection")}
                detail={t("personal.home.startBusinessLede")}
                testId="personal-businesses-available-empty"
              />
            ) : (
              <ExitsCleanList ownInlineInset={false} data-testid="personal-businesses-available-list">
                <ExitsCleanListRows>
                  {available.map((row) => (
                    <AvailableProductRow key={row.productCode} row={row} />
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

function OwnedBusinessCard({
  row,
  entering,
  onOpen,
  onManage,
}: {
  row: PersonalProductAffiliationDto;
  entering: boolean;
  onOpen: (organizationId: string) => void;
  onManage: (organizationId: string, route: string) => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const capability = resolveProductPortfolioCapability(row);
  const identity = resolveProductIdentity(row.productCode, row.productDisplayName);
  const ready = capability.availability === "ready";
  const role = ownsProductOrganization(row)
    ? t("personal.home.ownerRole")
    : row.roleDisplay?.trim() || null;

  const primaryActions: Array<{
    key: string;
    label: string;
    variant: "solid" | "soft";
    onClick: () => void;
    trailingArrow?: boolean;
    testId: string;
    disabled?: boolean;
  }> = [];

  if (capability.canOpenProduct && row.organizationId) {
    primaryActions.push({
      key: "open",
      label: t("personal.businesses.open"),
      variant: "solid",
      onClick: () => onOpen(row.organizationId!),
      trailingArrow: true,
      testId: `portfolio-open-${row.productCode}`,
      disabled: entering,
    });
  }
  if (capability.canManageSubscription && row.organizationId && capability.manageRoute) {
    primaryActions.push({
      key: "manage",
      label: t("personal.subscriptions.manage"),
      variant: "soft",
      onClick: () => onManage(row.organizationId!, capability.manageRoute!),
      testId: `portfolio-manage-${row.productCode}`,
    });
  }

  const secondaryActions: Array<{ key: string; label: string; onClick: () => void; testId: string }> =
    [];
  if (capability.canChoosePlan && capability.choosePlanRoute) {
    secondaryActions.push({
      key: "choose",
      label: t("personal.subscriptions.choosePlan"),
      onClick: () => navigate(capability.choosePlanRoute!),
      testId: `portfolio-choose-plan-${row.productCode}`,
    });
  }
  if (capability.canStartBusiness && capability.startRoute) {
    secondaryActions.push({
      key: "start",
      label: t("personal.businesses.start"),
      onClick: () => navigate(capability.startRoute!),
      testId: `portfolio-start-${row.productCode}`,
    });
  }

  return (
    <article
      className="subscriptions-card businesses-card exits-animate-panel"
      data-shell="premium"
      data-testid={`product-portfolio-${row.productCode}`}
      data-ready={ready ? "true" : "false"}
    >
      <div className="subscriptions-card__head">
        <ExitsCardTitleIcon
          icon={identity.icon}
          tone={identity.tone}
          className="subscriptions-product-icon subscriptions-product-icon--lg"
          data-testid={`businesses-product-icon-${row.productCode}`}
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
                data-testid={`businesses-plan-${row.productCode}`}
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
        <div className="subscriptions-card__fact">
          <span className="subscriptions-card__fact-label">
            {t("personal.businesses.alreadyUsing")}
          </span>
        </div>
        {!row.canManageBilling ? (
          <div className="subscriptions-card__fact">
            <span className="subscriptions-card__fact-label">
              {t("personal.subscriptions.managedByOrganization")}
            </span>
          </div>
        ) : null}
        {!ready ? (
          <div className="subscriptions-card__fact">
            <span className="subscriptions-card__fact-label">
              {t("personal.businesses.comingSoon")}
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
              disabled={action.disabled}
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

function AvailableProductRow({ row }: { row: PersonalProductAffiliationDto }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const capability = resolveProductPortfolioCapability(row);
  const identity = resolveProductIdentity(row.productCode, row.productDisplayName);
  const ready = capability.availability === "ready";

  return (
    <ExitsCleanListRow
      className="flex w-full items-center gap-3"
      data-testid={`product-portfolio-${row.productCode}`}
    >
      <ExitsCardTitleIcon
        icon={identity.icon}
        tone={identity.tone}
        className="subscriptions-product-icon subscriptions-product-icon--md"
        data-testid={`businesses-product-icon-${row.productCode}`}
      />
      <ExitsCleanListRowMain
        title={row.productDisplayName}
        meta={
          ready ? (
            <p className="subscriptions-other-meta">{t("personal.businesses.noBusinessYet")}</p>
          ) : undefined
        }
      />
      <ExitsCleanListRowTrailing>
        {capability.canStartBusiness && capability.startRoute ? (
          <Button
            type="button"
            variant="soft"
            tone="primary"
            size="sm"
            shape="auto"
            data-testid={`portfolio-start-${row.productCode}`}
            onClick={() => navigate(capability.startRoute!)}
          >
            {t("personal.businesses.start")}
          </Button>
        ) : capability.canChoosePlan && capability.choosePlanRoute ? (
          <Button
            type="button"
            variant="soft"
            tone="primary"
            size="sm"
            shape="auto"
            data-testid={`portfolio-choose-plan-${row.productCode}`}
            onClick={() => navigate(capability.choosePlanRoute!)}
          >
            {t("personal.subscriptions.choosePlan")}
          </Button>
        ) : !ready ? (
          <StatusChip tone="neutral" appearance="soft" shape="soft">
            {t("personal.businesses.comingSoon")}
          </StatusChip>
        ) : null}
      </ExitsCleanListRowTrailing>
    </ExitsCleanListRow>
  );
}
