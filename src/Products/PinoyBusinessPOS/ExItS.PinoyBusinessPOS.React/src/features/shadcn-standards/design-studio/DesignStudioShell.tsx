import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { SidebarProvider } from "@/components/shadcn/sidebar";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";
import { DesignStudioSidebar } from "@/features/shadcn-standards/design-studio/DesignStudioSidebar";
import { DesignStudioTopbar } from "@/features/shadcn-standards/design-studio/DesignStudioTopbar";
import {
  DesignStudioMobileDock,
  DesignStudioMobileDrawer,
} from "@/features/shadcn-standards/design-studio/DesignStudioMobileNav";
import {
  DesignStudioControlsProvider,
  useDesignStudioControls,
} from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  applyStudioDesignSystemDocument,
  clearStudioDesignSystemDocument,
  EXITS_DESIGN_SYSTEM_VALUE,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { buildStudioShapeCssVars } from "@/features/shadcn-standards/design-studio/studio-shapes";
import {
  STUDIO_NAV,
  type StudioSectionId,
} from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  type StudioComponentId,
  type StudioNavigateHandler,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";
import { UiStandardsAppearanceHost } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost";
import { ExitsAppearanceProvider } from "@/lib/design/exits-appearance-context";
import { ExitsFieldFocusProvider } from "@/lib/design/exits-field-focus-context";
import "@/features/shadcn-standards/design-studio/design-studio.css";
import "@/features/shadcn-standards/design-studio/studio-shadcn-table.css";

export type { StudioNavigateHandler };

type ShellProps = {
  section: StudioSectionId;
  component?: StudioComponentId | null;
  onSectionChange: StudioNavigateHandler;
  children: ReactNode;
};

function DesignStudioShellInner({
  section,
  component = null,
  onSectionChange,
  children,
}: ShellProps) {
  const controls = useDesignStudioControls();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState("");

  const shapeVars = useMemo(
    () =>
      buildStudioShapeCssVars({
        buttonShape: controls.buttonShape,
        fieldShape: controls.fieldShape,
        badgeShape: controls.badgeShape,
      }),
    [controls.badgeShape, controls.buttonShape, controls.fieldShape],
  );

  const appearanceTokens = useMemo(
    () => ({
      size: controls.size,
      density: controls.density,
      buttonShape: controls.buttonShape,
      fieldShape: controls.fieldShape,
      badgeShape: controls.badgeShape,
    }),
    [controls.badgeShape, controls.buttonShape, controls.density, controls.fieldShape, controls.size],
  );

  useEffect(() => {
    applyStudioDesignSystemDocument({
      theme: controls.theme,
      palette: controls.palette,
      shapeVars,
    });
    return () => {
      clearStudioDesignSystemDocument();
    };
  }, [controls.palette, controls.theme, shapeVars]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = STUDIO_NAV.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return true;
    }
    return (
      item.label.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.id.includes(q)
    );
  });

  return (
    <ExitsAppearanceProvider value={appearanceTokens}>
    <ExitsFieldFocusProvider value={controls.fieldFocusMotion}>
    <TooltipProvider delayDuration={200}>
      <div
        className="exits-design-studio exits-shadcn-scope"
        data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
        data-exs-theme={controls.resolvedTheme}
        data-exs-primary={controls.palette}
        data-button-shape={controls.buttonShape}
        data-field-shape={controls.fieldShape}
        data-badge-shape={controls.badgeShape}
        data-field-focus-motion={controls.fieldFocusMotion}
        data-density={controls.density}
        data-size={controls.size}
        data-reduced-motion={controls.reducedMotionPreview ? "true" : "false"}
        style={shapeVars as CSSProperties}
      >
        <SidebarProvider
          open={!controls.sidebarCollapsed}
          onOpenChange={(open) => controls.setSidebarCollapsed(!open)}
          className="exits-design-studio__sidebar-provider min-h-0 p-0"
          style={
            {
              "--sidebar-width": "var(--studio-sidebar-w, 16rem)",
              "--sidebar-width-icon": "var(--studio-sidebar-w-collapsed, 3.5rem)",
            } as CSSProperties
          }
        >
          <div
            className="exits-design-studio__frame"
            data-collapsed={controls.sidebarCollapsed ? "true" : "false"}
          >
            <DesignStudioSidebar
              section={section}
              component={component}
              onNavigate={onSectionChange}
            />
            <div className="exits-design-studio__main">
              <DesignStudioTopbar
                section={section}
                onOpenDrawer={() => setDrawerOpen(true)}
                onOpenCommand={() => setCommandOpen(true)}
              />
              <main className="exits-design-studio__content" id="studio-main">
                {children}
              </main>
            </div>
          </div>
        </SidebarProvider>

        <DesignStudioMobileDock
          section={section}
          onNavigate={onSectionChange}
          onOpenMore={() => setDrawerOpen(true)}
        />
        <DesignStudioMobileDrawer
          section={section}
          component={component}
          onNavigate={onSectionChange}
          moreOpen={drawerOpen}
          onMoreOpenChange={setDrawerOpen}
        />

        <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Jump to section</DialogTitle>
              <DialogDescription>Studio command palette — mock navigation only.</DialogDescription>
            </DialogHeader>
            <Input
              autoFocus
              placeholder="Search sections…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search studio sections"
            />
            <div className="mt-2 flex max-h-64 flex-col gap-1 overflow-auto">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="exits-design-studio__nav-btn"
                    onClick={() => {
                      onSectionChange(item.id);
                      setCommandOpen(false);
                      setQuery("");
                    }}
                  >
                    <Icon className="exits-design-studio__nav-icon" aria-hidden />
                    <span className="exits-design-studio__nav-label">{item.label}</span>
                    <span className="exits-design-studio__nav-hint">{item.description}</span>
                  </button>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
    </ExitsFieldFocusProvider>
    </ExitsAppearanceProvider>
  );
}

export function DesignStudioShell(props: ShellProps) {
  return (
    <DesignStudioControlsProvider>
      <UiStandardsAppearanceHost>
        <DesignStudioShellInner {...props} />
      </UiStandardsAppearanceHost>
    </DesignStudioControlsProvider>
  );
}
