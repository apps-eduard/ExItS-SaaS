import { useLocation } from "react-router-dom";
import { Home, LayoutGrid, ListOrdered, MoreHorizontal, ShoppingCart } from "lucide-react";
import {
  buildOrgBottomNavTabs,
  matchOrgNavTab,
  type OrgNavTabId,
} from "@/features/shell/org-nav-config";
import { ShellTabs } from "@/features/shell/chrome/ShellTabs";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { isAuthenticatedOrColdStartOffline, useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

const ICONS = {
  home: Home,
  sell: ShoppingCart,
  catalog: LayoutGrid,
  orders: ListOrdered,
  more: MoreHorizontal,
} as const;

/**
 * Org bottom navigation — phone/tablet only.
 * Unmounted at desktop (>=1024); `lg:hidden` remains as a CSS safety net.
 */
export function OrgBottomNav() {
  const { t } = useI18n();
  const location = useLocation();
  const { status: sessionStatus } = useSession();
  const { sessionGrant, boundWorkspace } = useWorkspace();
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);

  if (isDesktop) {
    return null;
  }

  if (!isAuthenticatedOrColdStartOffline(sessionStatus) || !boundWorkspace) {
    return null;
  }

  if (location.pathname.startsWith("/onboarding") || location.pathname.startsWith("/subscription-checkout")) {
    return null;
  }

  const experience = boundWorkspace.experience ?? "operations";
  const tabs = buildOrgBottomNavTabs({
    grant: sessionGrant,
    experience,
    branchType: boundWorkspace.branchType,
  });
  const activeId = matchOrgNavTab(location.pathname, tabs);

  if (tabs.length === 0) {
    return null;
  }

  return (
    <ShellTabs
      testId="org-bottom-nav"
      label={t("org.nav.aria")}
      className="org-bottom-nav"
      activeId={activeId}
      tabs={tabs.map((tab) => ({ ...tab, label: t(tab.labelKey), icon: ICONS[tab.id as OrgNavTabId] }))}
    />
  );
}
