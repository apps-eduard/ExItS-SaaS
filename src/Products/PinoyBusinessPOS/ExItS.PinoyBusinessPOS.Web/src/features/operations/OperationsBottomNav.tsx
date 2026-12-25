import { useLocation } from "react-router-dom";
import {
  ArrowLeftRight,
  Boxes,
  Home,
  ListOrdered,
  MoreHorizontal,
  PackagePlus,
  ShoppingCart,
} from "lucide-react";
import {
  buildOperationsBottomNavTabs,
  matchOperationsNavTab,
  type OperationsNavTabId,
} from "@/features/operations/operations-nav-config";
import { usePurchasingNavigationBadge } from "@/features/purchasing/usePurchasingNavigationBadge";
import { ShellTabs } from "@/features/shell/chrome/ShellTabs";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { isAuthenticatedOrColdStartOffline, useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

const ICONS: Record<OperationsNavTabId, typeof Home> = {
  home: Home,
  sell: ShoppingCart,
  inventory: Boxes,
  orders: ListOrdered,
  transfers: ArrowLeftRight,
  purchasing: PackagePlus,
  more: MoreHorizontal,
};

/** Operations bottom nav — phone/tablet only; unmounted on desktop (>=1024). */
export function OperationsBottomNav() {
  const { t } = useI18n();
  const location = useLocation();
  const { status: sessionStatus } = useSession();
  const { sessionGrant, boundWorkspace } = useWorkspace();
  const purchasingBadge = usePurchasingNavigationBadge();
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);

  if (isDesktop) {
    return null;
  }

  if (!isAuthenticatedOrColdStartOffline(sessionStatus) || !boundWorkspace) {
    return null;
  }

  const experience = boundWorkspace.experience ?? "operations";
  const tabs = buildOperationsBottomNavTabs({
    grant: sessionGrant,
    experience,
    branchType: boundWorkspace.branchType,
  });
  const activeId = matchOperationsNavTab(location.pathname, tabs);

  if (tabs.length === 0) {
    return null;
  }

  return (
    <ShellTabs
      testId="operations-bottom-nav"
      label={t("operations.nav.aria")}
      className="org-bottom-nav operations-bottom-nav"
      activeId={activeId}
      tabs={tabs.map((tab) => {
        const label = t(tab.labelKey);
        const badge = tab.id === "purchasing" ? purchasingBadge.display : null;
        return {
          ...tab,
          label,
          icon: ICONS[tab.id],
          badge,
          ariaLabel: badge != null ? `${label}, ${purchasingBadge.count} items` : undefined,
        };
      })}
    />
  );
}
