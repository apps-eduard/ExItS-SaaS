import { useMemo, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import {
  ExitsMobileBottomNav,
  type ExitsMobileNavItem,
} from "@/components/exits/mobile-nav/ExitsMobileBottomNav";
import {
  buildHomeV3PrimaryNavItems,
  buildHomeV3SideNavTab,
  matchHomeV3NavItem,
} from "@/features/personal/home-v3/personal-home-v3-nav";
import { isPersonalHomePath } from "@/features/shell/shell-home-href";
import { useI18n } from "@/i18n/I18nProvider";

export type PersonalMobileBottomNavProps = {
  /** Opens / closes the existing SideNav drawer (Menu ↔ X accessory). */
  onMore: () => void;
  /**
   * Drawer expanded state for aria-expanded only.
   * Does not steal the dock active indicator from the current route.
   */
  moreExpanded?: boolean;
  className?: string;
  reduceMotion?: boolean;
  /** PersonalShell primary scroll owner for floating minimize. */
  scrollContainerRef?: RefObject<HTMLElement | null>;
};

/**
 * Personal mobile bottom navigation — owned once by PersonalShell.
 * Floating pill dock (Home · Utang · To-do · Orders · More) + Menu SideNav accessory.
 */
export function PersonalMobileBottomNav({
  onMore,
  moreExpanded = false,
  className,
  reduceMotion,
  scrollContainerRef,
}: PersonalMobileBottomNavProps) {
  const { t } = useI18n();
  const location = useLocation();
  const primary = useMemo(() => buildHomeV3PrimaryNavItems(), []);
  const sidenav = useMemo(() => buildHomeV3SideNavTab(), []);

  const items: ExitsMobileNavItem[] = useMemo(
    () => [
      ...primary.map((item) => ({
        id: item.id,
        label: t(item.labelKey),
        icon: item.icon,
        to: item.to,
        ariaLabel: t(item.labelKey),
      })),
      {
        id: sidenav.id,
        label: t(sidenav.labelKey),
        icon: sidenav.icon,
        onSelect: onMore,
        ariaLabel: moreExpanded ? t("shell.closeNavigation") : t("shell.openNavigation"),
        ariaExpanded: moreExpanded,
        ariaControls: "home-v3-more-sheet",
        accessory: true,
      },
    ],
    [moreExpanded, onMore, primary, sidenav, t],
  );

  const matched = matchHomeV3NavItem(location.pathname, primary);
  const onHome = isPersonalHomePath(location.pathname);
  const activeId =
    matched === "home" && onHome ? "home" : matched === "home" && !onHome ? null : matched;

  return (
    <div className="personal-mobile-bottom-host" data-testid="personal-mobile-bottom-host">
      <ExitsMobileBottomNav
        items={items}
        activeId={activeId}
        layoutId="personal-mobile-nav"
        className={className}
        testId="personal-mobile-bottom-nav"
        ariaLabel={t("personal.nav.aria")}
        surface="floating"
        hideOnDesktop
        reduceMotion={reduceMotion}
        scrollContainerRef={scrollContainerRef}
        scrollMinimize
      />
    </div>
  );
}
