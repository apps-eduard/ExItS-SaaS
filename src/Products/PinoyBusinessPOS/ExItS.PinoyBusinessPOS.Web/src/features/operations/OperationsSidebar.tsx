import { useLocation } from "react-router-dom";
import { useInventoryAwaitingInspectionBadge } from "@/features/inventory/useInventoryAwaitingInspectionBadge";
import {
  buildOperationsSidebarGroups,
  flattenOperationsSidebarItems,
  matchOperationsSidebarItem,
} from "@/features/operations/operations-nav-config";
import { usePurchasingNavigationBadge } from "@/features/purchasing/usePurchasingNavigationBadge";
import { ShellSidebar } from "@/features/shell/chrome/ShellSidebar";
import { useI18n } from "@/i18n/I18nProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

/** Desktop (lg+) sidebar of Operations and Selling. */
export function OperationsSidebar() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const { sessionGrant, boundWorkspace } = useWorkspace();
  const purchasing = usePurchasingNavigationBadge();
  const inspection = useInventoryAwaitingInspectionBadge();
  const groups = buildOperationsSidebarGroups({
    grant: sessionGrant,
    branchType: boundWorkspace?.branchType,
    experience: boundWorkspace?.experience ?? "operations",
  });

  return (
    <ShellSidebar
      scope="operations"
      label={t("operations.nav.aria")}
      activeId={matchOperationsSidebarItem(pathname, flattenOperationsSidebarItems(groups))}
      groups={groups.map((group) => ({
        id: group.id,
        title: t(group.titleKey),
        icon: group.icon,
        items: group.items.map((item) => {
          const label = t(item.labelKey);
          const count =
            item.id === "purchasing" ? purchasing : item.id === "awaiting-inspection" ? inspection : null;
          const badge = count?.display ?? null;
          return { ...item, label, badge, ariaLabel: badge != null ? `${label}, ${count?.count} items` : label };
        }),
      }))}
    />
  );
}
