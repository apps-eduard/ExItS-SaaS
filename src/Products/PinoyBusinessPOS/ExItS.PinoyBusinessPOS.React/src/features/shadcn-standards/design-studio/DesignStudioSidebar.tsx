import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/shadcn/sidebar";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  STUDIO_NAV,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";

type Props = {
  section: StudioSectionId;
  onNavigate: (id: StudioSectionId) => void;
};

function StudioSidebarCollapseControl() {
  const { toggleSidebar, state } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="mx-1 w-[calc(100%-0.5rem)] justify-start gap-2"
      onClick={toggleSidebar}
      aria-pressed={collapsed}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
    >
      {collapsed ? (
        <PanelLeftOpen className="size-4" aria-hidden />
      ) : (
        <PanelLeftClose className="size-4" aria-hidden />
      )}
      {!collapsed ? <span>Collapse</span> : null}
    </Button>
  );
}

/**
 * Design Studio desktop rail — Animate UI Radix Sidebar (hover highlight),
 * via shared `@/components/shadcn/sidebar`. Mobile keeps dock / drawer.
 */
export function DesignStudioSidebar({ section, onNavigate }: Props) {
  const { sidebarCollapsed } = useDesignStudioControls();

  return (
      <Sidebar
      collapsible="none"
      /* Width from Studio grid (`data-collapsed`); CSS overrides Animate UI fixed width. */
      className="exits-design-studio__sidebar"
      role="navigation"
      aria-label="Studio sections"
      animateOnHover
    >
      <SidebarHeader className="gap-2 p-0">
        <div className="exits-design-studio__brand">
          <div className="exits-design-studio__brand-mark" aria-hidden>
            EX
          </div>
          {!sidebarCollapsed ? (
            <div className="exits-design-studio__brand-copy">
              <strong>ExItS Studio</strong>
              <span>Design system lab</span>
            </div>
          ) : null}
        </div>
        <StudioSidebarCollapseControl />
      </SidebarHeader>

      <SidebarSeparator className="mx-0" />

      <SidebarContent className="overflow-auto px-0">
        <SidebarMenu className="exits-design-studio__nav gap-0.5 px-1">
          {STUDIO_NAV.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  isActive={active}
                  tooltip={item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onNavigate(item.id)}
                  className="exits-design-studio__nav-btn"
                >
                  <Icon className="exits-design-studio__nav-icon" aria-hidden />
                  {!sidebarCollapsed ? (
                    <span className="exits-design-studio__nav-label">{item.label}</span>
                  ) : null}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      {!sidebarCollapsed ? (
        <SidebarFooter className="p-0">
          <p className="exits-design-studio__rail-note">
            Development only. Patterns here are candidates for product adoption — production shell is
            unchanged.
          </p>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  );
}
