import { useEffect, useState } from "react";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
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
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/shadcn/sidebar";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  STUDIO_COMPONENT_NAV,
  type StudioComponentId,
  type StudioNavigateHandler,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  STUDIO_NAV,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";
import { cn } from "@/lib/utils";

type Props = {
  section: StudioSectionId;
  component?: StudioComponentId | null;
  onNavigate: StudioNavigateHandler;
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
 * via shared `@/components/shadcn/sidebar`. Components opens a submenu of cards.
 */
export function DesignStudioSidebar({
  section,
  component = null,
  onNavigate,
}: Props) {
  const { sidebarCollapsed } = useDesignStudioControls();
  const [componentsOpen, setComponentsOpen] = useState(
    section === "components",
  );

  useEffect(() => {
    if (section === "components") setComponentsOpen(true);
  }, [section]);

  return (
    <Sidebar
      collapsible="none"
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

            if (item.id === "components") {
              return (
                <Collapsible
                  key={item.id}
                  open={componentsOpen && !sidebarCollapsed}
                  onOpenChange={setComponentsOpen}
                  className="group/components-nav"
                >
                  <SidebarMenuItem>
                    <div className="flex w-full items-center gap-0.5">
                      <SidebarMenuButton
                        isActive={active && !component}
                        tooltip={item.label}
                        aria-label={item.label}
                        aria-current={active && !component ? "page" : undefined}
                        onClick={() => {
                          setComponentsOpen(true);
                          onNavigate("components", null);
                        }}
                        className="exits-design-studio__nav-btn flex-1"
                        data-testid="studio-nav-components"
                      >
                        <Icon
                          className="exits-design-studio__nav-icon"
                          aria-hidden
                        />
                        {!sidebarCollapsed ? (
                          <span className="exits-design-studio__nav-label">
                            {item.label}
                          </span>
                        ) : null}
                      </SidebarMenuButton>
                      {!sidebarCollapsed ? (
                        <CollapsibleTrigger asChild>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            className="size-7 shrink-0"
                            aria-label={
                              componentsOpen
                                ? "Collapse components submenu"
                                : "Expand components submenu"
                            }
                            data-testid="studio-nav-components-toggle"
                          >
                            <ChevronRight
                              className={cn(
                                "size-4 transition-transform duration-180",
                                componentsOpen && "rotate-90",
                              )}
                              aria-hidden
                            />
                          </Button>
                        </CollapsibleTrigger>
                      ) : null}
                    </div>
                    <CollapsibleContent>
                      <SidebarMenuSub
                        className="exits-design-studio__nav-sub mx-2"
                        data-testid="studio-nav-components-submenu"
                      >
                        {STUDIO_COMPONENT_NAV.map((sub) => {
                          const subActive =
                            section === "components" && component === sub.id;
                          return (
                            <SidebarMenuSubItem key={sub.id}>
                              <SidebarMenuSubButton
                                asChild
                                size="sm"
                                isActive={subActive}
                              >
                                <button
                                  type="button"
                                  aria-current={subActive ? "page" : undefined}
                                  data-testid={`studio-nav-component-${sub.id}`}
                                  onClick={() =>
                                    onNavigate("components", sub.id)
                                  }
                                >
                                  <span>{sub.shortLabel}</span>
                                </button>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              );
            }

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
                    <span className="exits-design-studio__nav-label">
                      {item.label}
                    </span>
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
            Development only. Patterns here are candidates for product adoption —
            production shell is unchanged.
          </p>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  );
}
