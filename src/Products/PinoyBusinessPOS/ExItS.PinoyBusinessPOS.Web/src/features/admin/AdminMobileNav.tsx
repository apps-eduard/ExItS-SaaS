import { useLocation } from "react-router-dom";
import { BarChart3, Home, LayoutGrid, MoreHorizontal } from "lucide-react";
import {
  buildAdminMobileTabs,
  matchAdminMobileTab,
  type AdminMobileTabId,
} from "@/features/admin/admin-nav-config";
import { ShellTabs } from "@/features/shell/chrome/ShellTabs";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

const ICONS: Record<AdminMobileTabId, typeof Home> = {
  home: Home,
  manage: LayoutGrid,
  review: BarChart3,
  more: MoreHorizontal,
};

export function AdminMobileNav() {
  const { t } = useI18n();
  const location = useLocation();
  const { sessionGrant } = useWorkspace();
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);
  const tabs = buildAdminMobileTabs(sessionGrant);
  const activeId = matchAdminMobileTab(location.pathname, tabs);

  if (isDesktop || tabs.length === 0) {
    return null;
  }

  return (
    <ShellTabs
      testId="admin-mobile-nav"
      label={t("admin.mobile.aria")}
      activeId={activeId}
      tabs={tabs.map((tab) => ({ ...tab, label: t(tab.labelKey), icon: ICONS[tab.id] }))}
    />
  );
}
