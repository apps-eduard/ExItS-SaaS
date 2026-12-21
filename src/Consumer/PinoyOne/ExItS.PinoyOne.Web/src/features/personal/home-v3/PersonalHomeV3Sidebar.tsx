import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutGroup, useReducedMotion } from "motion/react";
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import {
  ExitsNavActiveIndicator,
  ExitsNavIndicatorSlot,
} from "@/components/exits/ExitsNavActiveIndicator";
import { CountBadge } from "@/components/exits/CountChip";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/shadcn/sidebar";
import {
  buildHomeV3SidebarGroups,
  flattenHomeV3NavItems,
  homeV3AccordionGroups,
  matchHomeV3NavItem,
  type HomeV3NavItem,
} from "@/features/personal/home-v3/personal-home-v3-nav";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import {
  capturePreferencesReturnFrom,
  isPreferencesDestination,
  preferencesNavigationState,
} from "@/features/preferences/preferences-return";
import { usePreferencesDestinationClick } from "@/features/preferences/usePreferencesDestinationClick";
import { useNotificationsDestinationClick } from "@/features/personal/useNotificationsDestinationClick";
import { formatUnreadNotificationBadge } from "@/features/personal/personal-notifications";
import { usePersonalNotificationUnreadCountQuery } from "@/features/personal/people-queries";
import { useI18n } from "@/i18n/I18nProvider";
import {
  exitsReducedMotionTween,
  exitsSpring,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";
import { resolveUserDisplayName } from "@/lib/user-display";
import { cn } from "@/lib/utils";
import { useSession } from "@/session/SessionProvider";
import { useSwitchToBusiness } from "@/business-handoff/use-switch-to-business";

export type PersonalHomeV3SidebarPresentation = "rail" | "drawer";

export type PersonalHomeV3SidebarAccountPreview = {
  displayName: string;
  accountType?: string;
  photoSrc?: string | null;
};

export type PersonalHomeV3SidebarProps = {
  /** Studio / tablet: hide expand control and keep icon rail */
  forceCollapsed?: boolean;
  className?: string;
  unreadBadge?: string | null;
  reduceMotion?: boolean;
  /**
   * `rail` — persistent desktop/tablet left SideNav.
   * `drawer` — expanded SideNav content for the mobile left overlay (More).
   */
  presentation?: PersonalHomeV3SidebarPresentation;
  /** Close host after a destination is chosen (drawer). */
  onNavigate?: () => void;
  /** Explicit close callback (drawer host; floating More/X is the visible control). */
  onClose?: () => void;
  /**
   * Design Studio: active-route pathname without nesting MemoryRouter.
   * When set, nav clicks call `onPreviewNavigate` instead of leaving the Studio page.
   */
  previewPathname?: string;
  onPreviewNavigate?: (to: string) => void;
  /** Studio-only account chrome when no live session name is available. */
  accountPreview?: PersonalHomeV3SidebarAccountPreview;
  /**
   * Studio-only illustrative trailing counts (never production).
   * Keys are PersonalNavItemId strings.
   */
  demoCounts?: Readonly<Record<string, string>>;
  /**
   * Studio-only: show the minimal workspace-switch footer without live switch permission.
   * Production visibility remains permission-gated via `useSwitchToBusiness`.
   */
  demoWorkspaceSwitch?: boolean;
};

const NAV_BUTTON_CLASS =
  "home-v3-sidebar__menu-btn exits-sidenav-main-item h-11 min-h-11 rounded-[10px] px-3 text-sm font-medium";

const SUB_BUTTON_CLASS =
  "home-v3-sidebar__sub-btn relative h-11 min-h-11 rounded-lg p-0 text-sm font-normal [&>svg]:hidden";

const SWITCH_BUTTON_CLASS =
  "home-v3-sidebar__switch-btn h-[60px] min-h-[44px] gap-3 rounded-none px-0 text-sm font-medium";

function SidebarAccountAvatar({
  name,
  photoSrc,
}: {
  name: string;
  photoSrc: string | null;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [photoSrc]);
  const show = Boolean(photoSrc) && !failed;
  return (
    <span className="home-v3-sidebar__account-avatar" aria-hidden>
      {show ? (
        <img
          src={photoSrc!}
          alt=""
          width={44}
          height={44}
          className="home-v3-sidebar__account-avatar-img"
          onError={() => setFailed(true)}
        />
      ) : (
        <PersonAvatar name={name} size="md" className="home-v3-sidebar__account-avatar-fallback" />
      )}
    </span>
  );
}

/**
 * Shared Personal SideNav content — one implementation for desktop rail + mobile drawer.
 * Driven by `personal-nav-config` via home-v3 adapters.
 */
export function PersonalHomeV3Sidebar({
  forceCollapsed,
  className,
  unreadBadge,
  reduceMotion: reduceMotionProp,
  presentation = "rail",
  onNavigate,
  previewPathname,
  onPreviewNavigate,
  accountPreview,
  demoCounts,
  demoWorkspaceSwitch = false,
}: PersonalHomeV3SidebarProps) {
  const { t } = useI18n();
  const location = useLocation();
  const { session } = useSession();
  const { state, toggleSidebar } = useSidebar();
  const osReduce = useReducedMotion();
  const reduceMotion = Boolean(reduceMotionProp || osReduce);
  const openPreferencesDestination = usePreferencesDestinationClick();
  const openNotificationsDestination = useNotificationsDestinationClick();
  const { canSwitch, switching, switchToBusiness, online } = useSwitchToBusiness();
  const unreadQuery = usePersonalNotificationUnreadCountQuery();
  const livePhoto = profilePhotoSrc(usePersonalAvatarPhoto());
  const badge =
    unreadBadge !== undefined
      ? unreadBadge
      : formatUnreadNotificationBadge(unreadQuery.data ?? 0);
  const pathname = previewPathname ?? location.pathname;
  const isPreview = previewPathname !== undefined;
  const isDrawer = presentation === "drawer";

  const displayName =
    accountPreview?.displayName?.trim() || resolveUserDisplayName(session) || "";
  const accountType =
    accountPreview?.accountType?.trim() || t("personal.workspaceLabel");
  const photoSrc =
    accountPreview?.photoSrc !== undefined ? accountPreview.photoSrc : livePhoto;

  const groups = useMemo(() => buildHomeV3SidebarGroups(), []);
  const items = useMemo(() => flattenHomeV3NavItems(groups), [groups]);
  const activeId = matchHomeV3NavItem(pathname, items);
  const accordionDefs = useMemo(() => homeV3AccordionGroups(groups), [groups]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const g of accordionDefs) {
      init[g.id] = true;
    }
    return init;
  });

  // Drawer always shows the expanded SideNav presentation.
  const isCollapsed = isDrawer ? false : Boolean(forceCollapsed) || state === "collapsed";
  const ringTransition = reduceMotion ? exitsReducedMotionTween : exitsTween.normal;
  const hideCollapseToggle = Boolean(forceCollapsed) || isDrawer;

  useEffect(() => {
    if (!activeId) return;
    setExpanded((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const g of accordionDefs) {
        if (g.items.some((item) => item.id === activeId) && !next[g.id]) {
          next[g.id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [activeId, accordionDefs]);

  function afterDestination(event: MouseEvent<HTMLAnchorElement>, item: HomeV3NavItem) {
    if (!item.to) return;
    const isActive = activeId === item.id;
    if (isDrawer && isActive) {
      event.preventDefault();
    }
    if (isDrawer || onNavigate) {
      onNavigate?.();
    }
  }

  function linkHandlers(item: HomeV3NavItem, preferencesState: unknown) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (!item.to) return;
      if (isPreview) {
        event.preventDefault();
        onPreviewNavigate?.(item.to);
        onNavigate?.();
        return;
      }
      if (openNotificationsDestination(item.to, event)) {
        afterDestination(event, item);
        return;
      }
      if (openPreferencesDestination(item.to, event)) {
        afterDestination(event, item);
        return;
      }
      if (preferencesState) {
        capturePreferencesReturnFrom(location.pathname, location.search);
      }
      afterDestination(event, item);
    };
  }

  function itemTestId(item: HomeV3NavItem) {
    return isDrawer ? `home-v3-more-${item.id}` : item.testId;
  }

  function groupTestId(groupId: string) {
    return isDrawer ? `home-v3-more-group-${groupId}` : `home-v3-sidebar-group-${groupId}`;
  }

  function trailingCount(item: HomeV3NavItem): {
    value: string;
    fixture: boolean;
  } | null {
    if (item.id === "notifications" && badge) {
      return { value: badge, fixture: false };
    }
    const demo = demoCounts?.[item.id];
    if (demo) {
      return { value: demo, fixture: true };
    }
    return null;
  }

  /** Primary destinations + collapsed icon rail — keep icons. */
  function renderIconLink(item: HomeV3NavItem, opts?: { inPrimary?: boolean }) {
    if (!item.to) return null;
    const Icon = item.icon;
    const label = t(item.labelKey);
    const isActive = activeId === item.id;
    const preferencesState = isPreferencesDestination(item.to)
      ? preferencesNavigationState(location.pathname, location.search)
      : undefined;
    const count = trailingCount(item);
    const showLeadingRing = !isCollapsed && isActive && Boolean(opts?.inPrimary);

    return (
      <SidebarMenuItem key={item.id}>
        <SidebarMenuButton
          asChild
          isActive={isActive}
          tooltip={count ? `${label} (${count.value})` : label}
          className={NAV_BUTTON_CLASS}
          data-nav-level="primary"
        >
          <NavLink
            to={item.to}
            end={item.end}
            state={preferencesState}
            data-testid={itemTestId(item)}
            data-active={isActive ? "true" : "false"}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            onClick={linkHandlers(item, preferencesState)}
          >
            {!isCollapsed ? (
              <ExitsNavIndicatorSlot>
                {showLeadingRing ? (
                  <ExitsNavActiveIndicator
                    layoutId="home-v3-main-ring"
                    transition={ringTransition}
                    testId="home-v3-sidebar-main-ring"
                  />
                ) : null}
              </ExitsNavIndicatorSlot>
            ) : null}
            <Icon
              className="home-v3-sidebar__nav-icon size-[1.375rem] shrink-0"
              strokeWidth={1.75}
              aria-hidden
            />
            <span className="home-v3-sidebar__label">{label}</span>
            {count ? (
              <span
                className="home-v3-sidebar__badge justify-self-end"
                aria-hidden
                data-fixture={count.fixture ? "true" : undefined}
              >
                <CountBadge
                  count={count.value}
                  tone="primary"
                  urgent={item.id === "notifications" && !count.fixture}
                  size="sm"
                  hideZero
                />
              </span>
            ) : (
              <span className="home-v3-sidebar__trail-spacer" aria-hidden />
            )}
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  /** Expanded accordion children — guide rail + shared ring + full-width surface. */
  function renderSubmenuLink(item: HomeV3NavItem, groupId: string) {
    if (!item.to) return null;
    const label = t(item.labelKey);
    const isActive = activeId === item.id;
    const preferencesState = isPreferencesDestination(item.to)
      ? preferencesNavigationState(location.pathname, location.search)
      : undefined;
    const count = trailingCount(item);

    return (
      <SidebarMenuItem key={item.id} className="home-v3-sidebar__sub-item">
        <SidebarMenuButton
          asChild
          isActive={isActive}
          tooltip={count ? `${label} (${count.value})` : label}
          className={cn(SUB_BUTTON_CLASS, isActive && "font-semibold")}
          data-nav-level="sub"
          data-active={isActive ? "true" : "false"}
        >
          <NavLink
            to={item.to}
            end={item.end}
            state={preferencesState}
            data-testid={itemTestId(item)}
            data-active={isActive ? "true" : "false"}
            data-nav-level="sub"
            className="home-v3-sidebar__sub-link exits-sidenav-submenu-item"
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            onClick={linkHandlers(item, preferencesState)}
          >
            <ExitsNavIndicatorSlot className="home-v3-sidebar__sub-rail">
              {isActive ? (
                <ExitsNavActiveIndicator
                  layoutId={`home-v3-sub-ring-${groupId}`}
                  transition={ringTransition}
                  testId="home-v3-sidebar-active-ring"
                />
              ) : null}
            </ExitsNavIndicatorSlot>
            <span
              className={cn(
                "home-v3-sidebar__sub-surface exits-sidenav-submenu-surface",
                isActive && "home-v3-sidebar__sub-surface--active",
              )}
            >
              <span
                className={cn(
                  "home-v3-sidebar__label home-v3-sidebar__sub-label exits-sidenav-submenu-label",
                  isActive && "home-v3-sidebar__sub-label--active",
                )}
              >
                {label}
              </span>
              {count ? (
                <span
                  className="home-v3-sidebar__badge"
                  aria-hidden
                  data-fixture={count.fixture ? "true" : undefined}
                >
                  <CountBadge
                    count={count.value}
                    tone="primary"
                    urgent={item.id === "notifications" && !count.fixture}
                    size="sm"
                    hideZero
                  />
                </span>
              ) : null}
            </span>
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  const switchLabel = switching
    ? t("personal.more.switchingBusiness")
    : t("personal.more.switchToBusiness");
  const showSwitch = canSwitch || demoWorkspaceSwitch;

  const primary = groups.find((g) => g.id === "primary");
  const showAccount = Boolean(displayName);

  const body = (
    <>
      <SidebarHeader className="home-v3-sidebar__header gap-0 border-b border-sidebar-border p-0">
        <div
          className={cn(
            "home-v3-sidebar__account-row",
            isCollapsed && "home-v3-sidebar__account-row--collapsed",
          )}
          data-testid="home-v3-sidebar-account"
        >
          {showAccount ? (
            <>
              <SidebarAccountAvatar name={displayName} photoSrc={photoSrc ?? null} />
              <div
                className={cn(
                  "home-v3-sidebar__account-copy min-w-0",
                  isCollapsed && "sr-only",
                )}
              >
                <p className="home-v3-sidebar__account-name truncate">{displayName}</p>
                <p className="home-v3-sidebar__account-type truncate">{accountType}</p>
              </div>
            </>
          ) : null}
          {!isDrawer && !hideCollapseToggle ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="home-v3-sidebar__collapse-toggle ms-auto shrink-0"
              data-testid="home-v3-sidebar-toggle"
              aria-label={
                isCollapsed ? t("shell.openNavigation") : t("shell.closeNavigation")
              }
              aria-expanded={!isCollapsed}
              onClick={toggleSidebar}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="size-4" aria-hidden />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden />
              )}
            </Button>
          ) : null}
        </div>
      </SidebarHeader>

      <SidebarContent className="home-v3-sidebar__nav gap-0 overflow-y-auto px-2">
        {primary ? (
          <SidebarGroup className="home-v3-sidebar__primary-group p-0">
            <LayoutGroup id="home-v3-main-nav">
              <SidebarMenu
                className="home-v3-sidebar__main-menu gap-1"
                data-testid={isDrawer ? "home-v3-more-primary" : "home-v3-sidebar-primary"}
              >
                {primary.items.map((item) =>
                  renderIconLink(item, { inPrimary: true }),
                )}
              </SidebarMenu>
            </LayoutGroup>
          </SidebarGroup>
        ) : null}

        {accordionDefs.map((group) => {
          if (isCollapsed) {
            return (
              <SidebarGroup
                key={group.id}
                className="home-v3-sidebar__nav-group p-0"
                data-testid={groupTestId(group.id)}
                data-expanded="true"
              >
                <SidebarMenu className="gap-1">
                  {group.items.map((item) => renderIconLink(item))}
                </SidebarMenu>
              </SidebarGroup>
            );
          }

          const isOpen = expanded[group.id] !== false;
          return (
            <Collapsible
              key={group.id}
              open={isOpen}
              onOpenChange={(next) =>
                setExpanded((prev) => ({ ...prev, [group.id]: next }))
              }
              className="group/home-v3-nav-group home-v3-sidebar__nav-group"
            >
              <SidebarGroup
                className="p-0"
                data-testid={groupTestId(group.id)}
                data-expanded={isOpen ? "true" : "false"}
              >
                <SidebarGroupLabel asChild className="h-11 min-h-11 p-0">
                  <CollapsibleTrigger
                    type="button"
                    className="home-v3-sidebar__group-toggle"
                  >
                    <group.icon className="home-v3-sidebar__group-icon" aria-hidden />
                    <span className="home-v3-sidebar__group-title min-w-0 flex-1 truncate text-left">
                      {t(group.titleKey)}
                    </span>
                    <ChevronDown
                      className={cn(
                        "home-v3-sidebar__group-chevron",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </CollapsibleTrigger>
                </SidebarGroupLabel>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <LayoutGroup id={`home-v3-sub-${group.id}`}>
                      <div
                        className="home-v3-sidebar__submenu exits-sidenav-submenu"
                        data-testid={`home-v3-sidebar-submenu-${group.id}`}
                      >
                        <SidebarMenu className="home-v3-sidebar__submenu-menu gap-0">
                          {group.items.map((item) =>
                            renderSubmenuLink(item, group.id),
                          )}
                        </SidebarMenu>
                      </div>
                    </LayoutGroup>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          );
        })}
      </SidebarContent>

      {showSwitch ? (
        <SidebarFooter className="home-v3-sidebar__footer border-t border-sidebar-border p-0">
          <SidebarMenu className="w-full">
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                tooltip={switchLabel}
                className={SWITCH_BUTTON_CLASS}
                data-testid={isDrawer ? "home-v3-more-switch" : "home-v3-sidebar-switch"}
                data-nav-level="switch"
                aria-label={switchLabel}
                disabled={canSwitch ? switching || !online : false}
                onClick={() => {
                  if (canSwitch) {
                    void switchToBusiness();
                  }
                  onNavigate?.();
                }}
              >
                <span className="home-v3-sidebar__switch-icon-wrap" aria-hidden>
                  <ArrowLeftRight
                    className="home-v3-sidebar__switch-icon"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
                <span className="home-v3-sidebar__label home-v3-sidebar__switch-label min-w-0 flex-1 truncate text-start">
                  {switchLabel}
                </span>
                <ChevronRight
                  className="home-v3-sidebar__switch-chevron shrink-0 opacity-70"
                  aria-hidden
                />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      ) : null}
    </>
  );

  return (
    <Sidebar
      /*
       * Nested Home shell cannot use viewport-fixed `collapsible="icon"` (Sheet below 1024).
       * Official Animate UI Sidebar + Highlight; width collapse driven by SidebarProvider state
       * (same pattern as Design Studio). Drawer presentation reuses this wrapper so Highlight
       * context stays available inside the mobile Sheet portal.
       */
      collapsible="none"
      variant="sidebar"
      animateOnHover={!reduceMotion && !isDrawer}
      transition={reduceMotion ? exitsReducedMotionTween : exitsSpring.soft}
      className={cn(
        "home-v3-sidebar-root home-v3-sidebar-rail",
        isDrawer && "home-v3-sidebar--drawer home-v3-sidebar--force-visible",
        isCollapsed && "home-v3-sidebar-rail--collapsed",
        className,
      )}
      data-testid="home-v3-sidebar"
      data-collapsed={isCollapsed ? "true" : "false"}
      data-state={isDrawer ? "expanded" : state}
      data-presentation={isDrawer ? "drawer" : "rail"}
      aria-label={t("personal.nav.aria")}
    >
      {body}
    </Sidebar>
  );
}
