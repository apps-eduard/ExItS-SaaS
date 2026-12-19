import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { IconComponent } from "@/components/icons/MaterialSymbol";
import {
  sidebarChromePrefix,
  type SidebarChrome,
} from "@/components/exits/sidebar-chrome";
import { cn } from "@/lib/cn";

/**
 * Collapsible sidenav section — full-width labels retained; only children hide.
 * `chrome` selects Business (`admin-sidebar`) vs Personal (`personal-sidebar`) class namespace.
 */
export function SidebarNavGroup({
  id,
  title,
  icon: Icon,
  chevron: Chevron = ChevronDown,
  expanded,
  active = false,
  onToggle,
  children,
  testId,
  chrome = "admin",
}: {
  id: string;
  title: string;
  icon: IconComponent;
  chevron?: IconComponent;
  expanded: boolean;
  /** True when this group owns the current route. */
  active?: boolean;
  onToggle: () => void;
  children: ReactNode;
  testId?: string;
  chrome?: SidebarChrome;
}) {
  const panelId = `sidebar-nav-group-panel-${id}`;
  const headerId = `sidebar-nav-group-header-${id}`;
  const p = sidebarChromePrefix(chrome);

  return (
    <div
      className={cn(
        `${p}__group`,
        !expanded && `${p}__group--collapsed`,
        active && `${p}__group--active`,
      )}
      data-testid={testId ?? `sidebar-nav-group-${id}`}
      data-expanded={expanded ? "true" : "false"}
      data-active={active ? "true" : "false"}
    >
      <button
        type="button"
        id={headerId}
        className={cn(
          `${p}__group-toggle`,
          expanded && `${p}__group-toggle--open`,
          active && `${p}__group-toggle--active`,
        )}
        aria-expanded={expanded}
        aria-controls={panelId}
        data-testid={`sidebar-nav-group-toggle-${id}`}
        onClick={onToggle}
      >
        <span className={`${p}__group-leading`}>
          <span className={`${p}__group-icon-wrap`} aria-hidden="true">
            <Icon className={`${p}__group-icon`} strokeWidth={2} />
          </span>
          <span className={`${p}__group-title m-0`}>{title}</span>
        </span>
        <span
          className={cn(
            `${p}__group-chevron-wrap`,
            expanded && `${p}__group-chevron-wrap--open`,
          )}
          aria-hidden="true"
        >
          <Chevron
            className={cn(
              `${p}__group-chevron size-3.5 shrink-0`,
              expanded && `${p}__group-chevron--open`,
            )}
            strokeWidth={2.25}
          />
        </span>
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        aria-hidden={expanded ? undefined : true}
        {...(!expanded ? ({ inert: true } as Record<string, boolean>) : {})}
        className={cn(
          `${p}__group-panel`,
          expanded && `${p}__group-panel--open`,
        )}
      >
        <div className={`${p}__group-panel-inner`}>{children}</div>
      </div>
    </div>
  );
}
