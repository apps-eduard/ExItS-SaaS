import { useLocation } from "react-router-dom";
import {
  buildAdminNavGroups,
  flattenAdminNavItems,
  matchAdminNavItem,
  resolveConfigureFulfillmentBranchId,
} from "@/features/admin/admin-nav-config";
import { ShellSidebar } from "@/features/shell/chrome/ShellSidebar";
import { useI18n } from "@/i18n/I18nProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

/** Desktop (lg+) sidebar of Manage Business. */
export function AdminSidebar() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const { sessionGrant, boundWorkspace, workspaces } = useWorkspace();
  const groups = buildAdminNavGroups(sessionGrant, {
    branchId: resolveConfigureFulfillmentBranchId({
      boundBranchId: boundWorkspace?.branchId,
      organizationId: boundWorkspace?.organizationId,
      workspaces: workspaces ?? [],
    }),
  });

  return (
    <ShellSidebar
      scope="admin"
      label={t("admin.nav.aria")}
      activeId={matchAdminNavItem(pathname, flattenAdminNavItems(groups))}
      groups={groups.map((group) => ({
        id: group.id,
        title: t(group.titleKey),
        icon: group.icon,
        items: group.items.map((item) => {
          const label = t(item.labelKey);
          const hint = item.locked && item.lockedReasonKey ? t(item.lockedReasonKey) : null;
          return { ...item, label, hint, ariaLabel: hint ? `${label} · ${hint}` : label };
        }),
      }))}
    />
  );
}
