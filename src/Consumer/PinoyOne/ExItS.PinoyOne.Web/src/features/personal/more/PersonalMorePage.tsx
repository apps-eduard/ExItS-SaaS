import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  Compass,
  Link2,
  QrCode,
  Receipt,
  Settings,
  Store,
  UserPen,
  UserPlus,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { listMyPendingOwnershipTransfers } from "@/api/platform/ownership-transfer-client";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  ExitsCleanList,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { PageHeader } from "@/components/exits/PageHeader";
import type { CardTitleIconTone } from "@/design-system/locks/card-title-icon-global-default";
import { useOptionalPersonalAppearance } from "@/features/personal/appearance/PersonalAppearanceHost";
import { PersonalInstallMoreEntry } from "@/features/personal/PersonalInstallOffer";
import { useNotificationsOverlay } from "@/features/personal/NotificationsOverlay";
import { PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY } from "@/features/personal/ownership/PersonalOwnershipTransfersPage";
import { useI18n } from "@/i18n/I18nProvider";
import { useSwitchToBusiness } from "@/business-handoff/use-switch-to-business";
import "@/features/personal/more/personal-more.css";

type MoreLinkRow = {
  key: string;
  label: string;
  icon: LucideIcon;
  tone: CardTitleIconTone;
  testId: string;
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
};

function MoreFeatureRow({ row }: { row: MoreLinkRow }) {
  const navigate = useNavigate();
  const Icon = row.icon;

  return (
    <li className="exits-clean-list__row-item">
      <button
        type="button"
        className="exits-clean-list__row exits-clean-list__row--interactive personal-more-row flex w-full items-center gap-3"
        data-testid={row.testId}
        disabled={row.disabled}
        onClick={() => {
          if (row.disabled) return;
          if (row.onClick) {
            row.onClick();
            return;
          }
          if (row.to) navigate(row.to);
        }}
      >
        <ExitsCardTitleIcon icon={Icon} tone={row.tone} className="personal-more-row__icon" />
        <ExitsCleanListRowMain title={row.label} />
        <ExitsCleanListRowTrailing>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </ExitsCleanListRowTrailing>
      </button>
    </li>
  );
}

function MoreFeatureGroup({
  title,
  testId,
  rows,
}: {
  title: string;
  testId: string;
  rows: MoreLinkRow[];
}) {
  if (rows.length === 0) return null;
  return (
    <section className="personal-more-group" data-testid={testId} aria-labelledby={`${testId}-title`}>
      <h2 id={`${testId}-title`} className="personal-more-group__title">
        {title}
      </h2>
      <ExitsCleanList ownInlineInset={false} data-testid={`${testId}-list`}>
        <ExitsCleanListRows>
          {rows.map((row) => (
            <MoreFeatureRow key={row.key} row={row} />
          ))}
        </ExitsCleanListRows>
      </ExitsCleanList>
    </section>
  );
}

/**
 * Personal More — secondary feature directory (fifth BottomNav tab).
 * Clean Lists + Samsung-inspired CardTitleIcon tiles; no ActionTile grid.
 */
export function PersonalMorePage() {
  const { t } = useI18n();
  const location = useLocation();
  const personalAppearance = useOptionalPersonalAppearance();
  const { openNotifications } = useNotificationsOverlay();
  const { canSwitch, switching, switchToBusiness, online } = useSwitchToBusiness();
  const pendingOwnershipQuery = useQuery({
    queryKey: PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY,
    queryFn: ({ signal }) => listMyPendingOwnershipTransfers(signal),
    staleTime: 60_000,
    retry: false,
  });
  const pendingOwnershipCount = pendingOwnershipQuery.data?.length ?? 0;
  const ownershipTileLabel =
    pendingOwnershipCount > 0
      ? t("personal.ownershipTransfers.moreTileCount").replace(
          "{count}",
          String(pendingOwnershipCount),
        )
      : t("personal.ownershipTransfers.moreTile");

  return (
    <div
      className="personal-page personal-more-page exits-page flex min-w-0 flex-col gap-4"
      data-testid="personal-more-page"
      data-design="premium-balanced"
      data-migrated-route="personal-more"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.more.title")}
        description={t("personal.more.lede")}
      />

      <PersonalInstallMoreEntry />

      <MoreFeatureGroup
        title={t("personal.guide.title")}
        testId="personal-more-guide"
        rows={[
          {
            key: "guide",
            label: t("personal.more.exploreExits"),
            icon: Compass,
            tone: "teal",
            testId: "more-open-guide",
            to: "/personal/guide",
          },
        ]}
      />

      {canSwitch ? (
        <MoreFeatureGroup
          title={t("personal.more.group.account")}
          testId="personal-more-account"
          rows={[
            {
              key: "switch",
              label: switching
                ? t("personal.more.switchingBusiness")
                : t("personal.more.switchToBusiness"),
              icon: Building2,
              tone: "blue",
              testId: "more-switch-to-business",
              disabled: switching || !online,
              onClick: () => void switchToBusiness(),
            },
          ]}
        />
      ) : null}
      {canSwitch && !online ? (
        <p
          className="m-0 text-[length:var(--exits-text-sm)] text-muted-foreground"
          data-testid="more-switch-offline"
        >
          {t("offline.requiredContextSwitch")}
        </p>
      ) : null}

      <MoreFeatureGroup
        title={t("personal.more.group.commerce")}
        testId="personal-more-commerce"
        rows={[
          {
            key: "stores",
            label: t("personal.more.stores"),
            icon: Store,
            tone: "orange",
            testId: "more-open-stores",
            to: "/personal/linked-merchants",
          },
          {
            key: "orders",
            label: t("personal.nav.orders"),
            icon: Receipt,
            tone: "orange",
            testId: "more-open-orders",
            to: "/personal/orders",
          },
          {
            key: "links",
            label: t("personal.customerLinks.title"),
            icon: Link2,
            tone: "orange",
            testId: "more-open-customer-links",
            to: "/personal/customer-links",
          },
        ]}
      />

      <MoreFeatureGroup
        title={t("personal.more.group.social")}
        testId="personal-more-social"
        rows={[
          {
            key: "invites",
            label: t("personal.social.invitationsTitle"),
            icon: UserPlus,
            tone: "teal",
            testId: "more-open-invitations",
            to: "/personal/invitations",
          },
          {
            key: "notifications",
            label: t("personal.social.notificationsTitle"),
            icon: Bell,
            tone: "teal",
            testId: "more-open-notifications",
            onClick: () =>
              openNotifications({
                returnTo: `${location.pathname}${location.search}`,
              }),
          },
          {
            key: "qr",
            label: t("personal.social.qrTitle"),
            icon: QrCode,
            tone: "teal",
            testId: "more-open-qr",
            to: "/personal/my-qr",
          },
          {
            key: "ownership",
            label: ownershipTileLabel,
            icon: ArrowLeftRight,
            tone: "violet",
            testId: "more-open-ownership-transfers",
            to: "/personal/ownership-transfers",
          },
          {
            key: "workplaces",
            label: t("personal.workplaces.moreTile"),
            icon: BriefcaseBusiness,
            tone: "violet",
            testId: "more-open-workplaces",
            to: "/personal/workplaces",
          },
        ]}
      />

      <MoreFeatureGroup
        title={t("personal.more.group.business")}
        testId="personal-more-business"
        rows={[
          {
            key: "preferences",
            label: t("preferences.title"),
            icon: Settings,
            tone: "violet",
            testId: "more-open-preferences",
            onClick: () => personalAppearance?.openAppearance(),
          },
          {
            key: "profile",
            label: t("personal.profile.edit"),
            icon: UserPen,
            tone: "blue",
            testId: "more-open-profile",
            to: "/personal/profile?edit=1",
          },
          {
            key: "start",
            label: t("personal.more.startBusiness"),
            icon: Building2,
            tone: "blue",
            testId: "more-open-start-business",
            to: "/personal/businesses",
          },
        ]}
      />
    </div>
  );
}
