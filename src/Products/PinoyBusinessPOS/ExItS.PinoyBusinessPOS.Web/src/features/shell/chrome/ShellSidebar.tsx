import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLeftRight, ChevronDown, FoldVertical, UnfoldVertical } from "lucide-react";
import type { IconComponent } from "@/components/icons/MaterialSymbol";
import { NavActivityCountBadge } from "@/components/exits/NavActivityCountBadge";
import {
  capturePreferencesReturnFrom,
  isPreferencesDestination,
  preferencesNavigationState,
} from "@/features/preferences/preferences-return";
import { usePreferencesDestinationClick } from "@/features/preferences/usePreferencesDestinationClick";
import { ShellMark } from "@/features/shell/chrome/ShellMark";
import { useGlideMark } from "@/features/shell/chrome/useGlideMark";
import { useSidebarRail } from "@/features/shell/chrome/useSidebarRail";
import { WorkplaceMenu } from "@/features/shell/chrome/WorkplaceMenu";
import { findActiveGroupId, type SidebarNavGroupScope } from "@/features/shell/sidebar-nav-group-accordion";
import { isAccordionNavGroup } from "@/features/shell/sidebar-nav-group-helpers";
import { useSidebarNavGroupAccordion } from "@/features/shell/useSidebarNavGroupAccordion";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import "./business-shell.css";

export type ShellNavItem = {
  id: string;
  to: string;
  end?: boolean;
  icon: IconComponent;
  label: string;
  /** Replaces the label for screen readers when there is more to say. */
  ariaLabel?: string;
  /** Said after the label, such as why an item is locked. */
  hint?: string | null;
  badge?: string | null;
  testId: string;
};

export type ShellNavGroup = {
  id: string;
  title: string;
  icon: IconComponent;
  items: ShellNavItem[];
};

/**
 * Desktop sidebar of Manage and Operations. Wide, it shows groups that open in place. As a rail, every group keeps
 * its name and opens a panel beside it. Items, permissions and routes come from the caller.
 */
export function ShellSidebar({
  scope,
  label,
  groups,
  activeId,
  className,
}: {
  scope: Exclude<SidebarNavGroupScope, "personal">;
  label: string;
  groups: readonly ShellNavGroup[];
  activeId: string | null;
  className?: string;
}) {
  const { t } = useI18n();
  const location = useLocation();
  const calm = usePrefersReducedMotion();
  const openPreferencesDestination = usePreferencesDestinationClick();
  const side = useRef<HTMLElement>(null);
  const { rail, rootProps } = useSidebarRail();
  const [panel, setPanel] = useState<string | null>(null);

  const folding = useMemo(() => groups.filter(isAccordionNavGroup), [groups]);
  const activeGroupId = findActiveGroupId(folding, activeId);
  const accordion = useSidebarNavGroupAccordion({
    scope,
    groupIds: folding.map((group) => group.id),
    activeGroupId,
  });
  const inPanel = rail && activeGroupId != null;
  useGlideMark(side, inPanel ? `group:${activeGroupId}` : activeId, calm);

  useEffect(() => setPanel(null), [location.pathname, rail]);
  useEffect(() => {
    if (!panel) return;
    const away = (event: PointerEvent) => {
      if (!side.current?.contains(event.target as Node)) setPanel(null);
    };
    const leave = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      side.current?.querySelector<HTMLElement>(`[data-nav-row="group:${panel}"]`)?.focus();
      setPanel(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", leave);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", leave);
    };
  }, [panel]);

  if (groups.length === 0) return null;

  const follow = (item: ShellNavItem, returns: boolean) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (openPreferencesDestination(item.to, event)) return;
    if (returns) capturePreferencesReturnFrom(location.pathname, location.search);
  };

  const row = (item: ShellNavItem, inside: boolean) => {
    const Icon = item.icon;
    const active = item.id === activeId;
    const returns = isPreferencesDestination(item.to);
    return (
      <li key={item.id}>
        <NavLink
          to={item.to}
          end={item.end}
          state={returns ? preferencesNavigationState(location.pathname, location.search) : undefined}
          onClick={follow(item, returns)}
          data-testid={item.testId}
          data-nav-row={item.id}
          aria-label={item.ariaLabel ?? item.label}
          aria-current={active ? "page" : undefined}
          className={cn("bs-row", inside && "bs-row--in", active && "bs-row--on")}
        >
          {active ? <span className="bs-row-mark" data-nav-mark aria-hidden /> : null}
          <Icon className="bs-row-icon" aria-hidden />
          <span className="bs-row-name">
            {item.label}
            {item.hint ? <small> · {item.hint}</small> : null}
          </span>
          {item.badge != null ? (
            <NavActivityCountBadge
              display={item.badge}
              selected={active}
              className="bs-row-count"
              testId={`${item.testId}-badge`}
            />
          ) : null}
        </NavLink>
      </li>
    );
  };

  const everyGroup = accordion.allExpanded ? t("shell.collapseAllNavGroups") : t("shell.expandAllNavGroups");
  const switchLabel = t("workspace.switch");

  return (
    <aside
      ref={side}
      className={cn("bs-side", rail && "bs-side--rail", className)}
      data-testid={`${scope}-sidebar`}
      aria-label={label}
      {...rootProps}
      onBlur={(event) => {
        rootProps.onBlur(event);
        if (panel && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) setPanel(null);
      }}
    >
      <div className="bs-brand" data-testid={`${scope}-sidebar-brand`} aria-label={t("app.name")}>
        <ShellMark />
        <p className="bs-brand-name" aria-hidden>
          {t("app.name")}
        </p>
        <button
          type="button"
          className="bs-icon-button bs-brand-fold"
          aria-label={everyGroup}
          title={everyGroup}
          aria-pressed={accordion.allExpanded}
          data-testid={`${scope}-sidebar-brand-collapse-toggle`}
          onClick={accordion.toggleAll}
        >
          {accordion.allExpanded ? <FoldVertical aria-hidden /> : <UnfoldVertical aria-hidden />}
        </button>
      </div>

      <WorkplaceMenu testId={`${scope}-workplace`} rail={rail} />

      <nav className="bs-nav">
        {groups.map((group) => {
          if (!isAccordionNavGroup(group)) {
            return (
              <ul key={group.id} data-testid={`sidebar-nav-solo-${group.id}`}>
                {group.items.map((item) => row(item, false))}
              </ul>
            );
          }
          const Icon = group.icon;
          const active = group.id === activeGroupId;
          const open = rail ? panel === group.id : accordion.isGroupExpanded(group.id);
          const waiting = !open && group.items.some((item) => item.badge != null);
          return (
            <div
              key={group.id}
              className="bs-group"
              data-testid={`sidebar-nav-group-${group.id}`}
              data-expanded={open}
              data-active={active}
            >
              <button
                type="button"
                id={`sidebar-nav-group-header-${group.id}`}
                className={cn("bs-row bs-row--group", rail && active && "bs-row--on")}
                aria-expanded={open}
                aria-controls={`sidebar-nav-group-panel-${group.id}`}
                data-testid={`sidebar-nav-group-toggle-${group.id}`}
                data-nav-row={`group:${group.id}`}
                onClick={() =>
                  rail ? setPanel(open ? null : group.id) : accordion.toggleGroup(group.id)
                }
              >
                {rail && active ? <span className="bs-row-mark" data-nav-mark aria-hidden /> : null}
                <span className="bs-row-icon-wrap" aria-hidden>
                  <Icon className="bs-row-icon" />
                  {waiting ? <span className="bs-row-dot" /> : null}
                </span>
                <span className="bs-row-name">{group.title}</span>
                <ChevronDown className="bs-row-open" aria-hidden />
              </button>
              <div
                id={`sidebar-nav-group-panel-${group.id}`}
                role="region"
                aria-labelledby={`sidebar-nav-group-header-${group.id}`}
                aria-hidden={open ? undefined : true}
                inert={!open}
                className="bs-pages"
                data-open={open}
              >
                <div>
                  <p className="bs-pages-title" aria-hidden>
                    {group.title}
                  </p>
                  <ul>{group.items.map((item) => row(item, true))}</ul>
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      <div className="bs-side-foot">
        <Link
          to="/workspace"
          className="bs-row"
          data-testid={`${scope}-sidebar-switch-workspace`}
          aria-label={switchLabel}
        >
          <ArrowLeftRight className="bs-row-icon" aria-hidden />
          <span className="bs-row-name">{switchLabel}</span>
        </Link>
      </div>
    </aside>
  );
}
