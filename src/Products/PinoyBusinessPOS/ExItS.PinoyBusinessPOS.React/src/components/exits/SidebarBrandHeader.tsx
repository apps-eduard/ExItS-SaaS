import { FoldVertical, UnfoldVertical } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import {
  sidebarChromePrefix,
  type SidebarChrome,
} from "@/components/exits/sidebar-chrome";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Shared desktop sidebar brand for Organization Admin, Operations, and Personal.
 * Toggle collapses/expands all navigation groups — never resizes the sidenav.
 * `chrome` selects Business (`admin-sidebar`) vs Personal (`personal-sidebar`) class namespace.
 */
export function SidebarBrandHeader({
  testId = "sidebar-brand",
  allGroupsExpanded,
  onToggleAllGroups,
  chrome = "admin",
}: {
  testId?: string;
  /** When true, the control offers Collapse all; otherwise Expand all. */
  allGroupsExpanded: boolean;
  onToggleAllGroups: () => void;
  chrome?: SidebarChrome;
}) {
  const { t } = useI18n();
  const productName = t("app.name");
  const toggleLabel = allGroupsExpanded
    ? t("shell.collapseAllNavGroups")
    : t("shell.expandAllNavGroups");
  const p = sidebarChromePrefix(chrome);

  return (
    <div className={`${p}__brand`} data-testid={testId} aria-label={productName}>
      <div className={`${p}__brand-main`}>
        <span className={`${p}__mark`} aria-hidden="true">
          <span className={`${p}__mark-glyph`}>E</span>
        </span>
        <p className={`${p}__product ${p}__brand-label m-0`} aria-hidden="true">
          {productName}
        </p>
      </div>
      <IconButton
        label={toggleLabel}
        aria-pressed={allGroupsExpanded}
        data-testid={`${testId}-collapse-toggle`}
        className={`${p}__collapse-toggle`}
        onClick={onToggleAllGroups}
      >
        {allGroupsExpanded ? (
          <FoldVertical
            aria-hidden="true"
            className={`${p}__collapse-icon size-[17px]`}
            strokeWidth={2.15}
          />
        ) : (
          <UnfoldVertical
            aria-hidden="true"
            className={`${p}__collapse-icon size-[17px]`}
            strokeWidth={2.15}
          />
        )}
      </IconButton>
    </div>
  );
}
