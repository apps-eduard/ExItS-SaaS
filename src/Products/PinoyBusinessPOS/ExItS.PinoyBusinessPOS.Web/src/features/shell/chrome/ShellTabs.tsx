import { useRef } from "react";
import { NavLink } from "react-router-dom";
import type { IconComponent } from "@/components/icons/MaterialSymbol";
import { NavActivityCountBadge } from "@/components/exits/NavActivityCountBadge";
import { useGlideMark } from "@/features/shell/chrome/useGlideMark";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { EXITS_EXPERIENCE_ATTR, experienceThemeClass } from "@/lib/theme/exits-experience";
import "./business-shell.css";

export type ShellTab = {
  id: string;
  to: string;
  end?: boolean;
  label: string;
  ariaLabel?: string;
  icon: IconComponent;
  testId: string;
  primary?: boolean;
  badge?: string | null;
};

/** Phone and tablet navigation, under the thumb. One component for Manage, Operations and the remaining pages. */
export function ShellTabs({
  testId,
  label,
  tabs,
  activeId,
  className,
}: {
  testId: string;
  label: string;
  tabs: readonly ShellTab[];
  activeId: string | null;
  className?: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const calm = usePrefersReducedMotion();
  useGlideMark(nav, activeId, calm);

  return (
    <nav
      ref={nav}
      data-testid={testId}
      aria-label={label}
      className={cn("ds bs-tabs lg:hidden", experienceThemeClass("business"), className)}
      {...{ [EXITS_EXPERIENCE_ATTR]: "business" }}
    >
      <ul>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeId;
          return (
            <li key={tab.id}>
              <NavLink
                to={tab.to}
                end={tab.end}
                data-testid={tab.testId}
                data-nav-row={tab.id}
                aria-label={tab.ariaLabel}
                aria-current={active ? "page" : undefined}
                className={cn("bs-tab", active && "bs-tab--on", tab.primary && "bs-tab--main")}
              >
                {active ? <span className="bs-tab-mark" data-nav-mark aria-hidden /> : null}
                <span className="bs-tab-icon">
                  <Icon aria-hidden strokeWidth={tab.primary ? 2.25 : 2} />
                  {tab.badge != null ? (
                    <NavActivityCountBadge
                      display={tab.badge}
                      selected={active}
                      testId={`${tab.testId}-badge`}
                      className="bs-tab-count"
                    />
                  ) : null}
                </span>
                <span className="bs-tab-name">{tab.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
