import { useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { symbol } from "@/components/icons/MaterialSymbol";

const ExpandIcon = symbol("expand_more");
const SwitchIcon = symbol("swap_horiz");
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { SidebarBrandHeader } from "@/components/exits/SidebarBrandHeader";
import { SidebarNavGroup } from "@/components/exits/SidebarNavGroup";
import {
  buildPersonalSidebarGroups,
  flattenPersonalNavItems,
  matchPersonalNavItem,
  type PersonalNavItem,
} from "@/features/personal/personal-nav-config";
import {
  capturePreferencesReturnFrom,
  isPreferencesDestination,
  preferencesNavigationState,
} from "@/features/preferences/preferences-return";
import { usePreferencesDestinationClick } from "@/features/preferences/usePreferencesDestinationClick";
import { useNotificationsDestinationClick } from "@/features/personal/useNotificationsDestinationClick";
import { findActiveGroupId } from "@/features/shell/sidebar-nav-group-accordion";
import { isAccordionNavGroup } from "@/features/shell/sidebar-nav-group-helpers";
import { useSidebarNavGroupAccordion } from "@/features/shell/useSidebarNavGroupAccordion";
import { useSidebarNavTooltipEnabled } from "@/features/shell/useSidebarNavTooltipEnabled";
import { usePreferences } from "@/hooks/usePreferences";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { useSwitchToBusiness } from "@/workspace/use-switch-to-business";

/** Desktop (lg+) Personal sidebar — Personal-owned chrome (no admin-sidebar* classes). */
export function PersonalSidebar() {
  const { t } = useI18n();
  const { preferences } = usePreferences();
  const iconRail = preferences.navigationMode === "compact";
  const location = useLocation();
  const { canSwitch, switching, switchToBusiness, online } = useSwitchToBusiness();
  const openPreferencesDestination = usePreferencesDestinationClick();
  const openNotificationsDestination = useNotificationsDestinationClick();
  const groups = buildPersonalSidebarGroups();
  const items = flattenPersonalNavItems(groups);
  const activeId = matchPersonalNavItem(location.pathname, items);
  const accordionGroups = useMemo(
    () => groups.filter((g) => g.id !== "primary" && isAccordionNavGroup(g)),
    [groups],
  );
  const activeGroupId = useMemo(
    () => findActiveGroupId(accordionGroups, activeId),
    [accordionGroups, activeId],
  );
  const groupIds = useMemo(() => accordionGroups.map((g) => g.id), [accordionGroups]);
  const accordion = useSidebarNavGroupAccordion({
    scope: "personal",
    groupIds,
    activeGroupId,
  });
  const tooltipEnabled = useSidebarNavTooltipEnabled();
  const switchLabel = switching
    ? t("personal.more.switchingBusiness")
    : t("personal.more.switchToBusiness");

  const renderItem = (item: PersonalNavItem) => {
    const Icon = item.icon;
    const isActive = activeId === item.id;
    const preferencesState = isPreferencesDestination(item.to)
      ? preferencesNavigationState(location.pathname, location.search)
      : undefined;
    const label = t(item.labelKey);
    const sidebarTestId = item.testId.startsWith("personal-nav-")
      ? item.testId.replace("personal-nav-", "personal-sidebar-")
      : item.testId;
    const link = (
      <NavLink
        to={item.to}
        end={item.end}
        state={preferencesState}
        onClick={(event) => {
          if (openNotificationsDestination(item.to, event)) {
            return;
          }
          if (openPreferencesDestination(item.to, event)) {
            return;
          }
          if (preferencesState) {
            capturePreferencesReturnFrom(location.pathname, location.search);
          }
        }}
        data-testid={sidebarTestId}
        aria-label={label}
        aria-current={isActive ? "page" : undefined}
        className={cn("personal-sidebar__link", isActive && "personal-sidebar__link--active")}
      >
        <Icon className="personal-sidebar__icon size-5 shrink-0" strokeWidth={1.75} aria-hidden />
        <span className="personal-sidebar__label min-w-0 flex-1 truncate">{label}</span>
      </NavLink>
    );
    return (
      <li key={item.id}>
        <ExitsTooltip content={label} placement="end" disabled={!tooltipEnabled}>
          {link}
        </ExitsTooltip>
      </li>
    );
  };

  return (
    <aside
      className={cn("personal-sidebar", "personal-sidebar--expanded")}
      data-testid="personal-sidebar"
      aria-label={t("personal.nav.aria")}
    >
      <SidebarBrandHeader
        chrome="personal"
        testId="personal-sidebar-brand"
        allGroupsExpanded={accordion.allExpanded}
        onToggleAllGroups={accordion.toggleAll}
      />

      <nav className="personal-sidebar__nav">
        {groups.map((group, index) => {
          if (group.id === "primary") {
            return (
              <ul
                key={group.id}
                className="personal-sidebar__solo m-0 list-none p-0"
                data-testid="sidebar-nav-solo-primary"
              >
                {group.items.map(renderItem)}
              </ul>
            );
          }

          if (!isAccordionNavGroup(group)) {
            return null;
          }

          const prev = groups[index - 1];
          const showRule = prev != null;

          return (
            <div key={group.id} className="personal-sidebar__group-block">
              {showRule ? <div className="personal-sidebar__nav-rule" aria-hidden="true" /> : null}
              <SidebarNavGroup
                chrome="personal"
                id={group.id}
                title={t(group.titleKey)}
                icon={group.icon}
                chevron={ExpandIcon}
                expanded={iconRail || accordion.isGroupExpanded(group.id)}
                active={activeGroupId === group.id}
                onToggle={() => {
                  if (!iconRail) {
                    accordion.toggleGroup(group.id);
                  }
                }}
              >
                <ul className="m-0 list-none space-y-0.5 p-0">{group.items.map(renderItem)}</ul>
              </SidebarNavGroup>
            </div>
          );
        })}
      </nav>

      {canSwitch ? (
        <div className="personal-sidebar__footer">
          <ExitsTooltip content={switchLabel} placement="end" disabled={!tooltipEnabled}>
            <button
              type="button"
              className="personal-sidebar__switch w-full cursor-pointer border-0 bg-transparent text-left"
              data-testid="personal-sidebar-switch-workspace"
              aria-label={switchLabel}
              disabled={switching || !online}
              onClick={() => void switchToBusiness()}
            >
              <SwitchIcon className="size-5 shrink-0" aria-hidden />
              <span className="personal-sidebar__label">{switchLabel}</span>
            </button>
          </ExitsTooltip>
        </div>
      ) : null}
    </aside>
  );
}
