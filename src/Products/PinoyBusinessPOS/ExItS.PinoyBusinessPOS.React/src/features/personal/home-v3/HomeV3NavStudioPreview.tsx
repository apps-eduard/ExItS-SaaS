import { useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/shadcn/button";
import { SidebarProvider } from "@/components/shadcn/sidebar";
import { PageHeaderView } from "@/components/exits/PageHeader";
import {
  ExitsMobileBottomNav,
  type ExitsMobileNavItem,
} from "@/components/exits/mobile-nav/ExitsMobileBottomNav";
import { PersonalHomeGreetingBar } from "@/features/personal/PersonalHomeGreetingBar";
import { PersonalHomeV3MoreSheet } from "@/features/personal/home-v3/PersonalHomeV3MoreSheet";
import { PersonalHomeV3Sidebar } from "@/features/personal/home-v3/PersonalHomeV3Sidebar";
import {
  buildHomeV3PrimaryNavItems,
  buildHomeV3SideNavTab,
  PERSONAL_HOME_V3_PATH,
} from "@/features/personal/home-v3/personal-home-v3-nav";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/home-v3/personal-home-v3-nav.css";
import "@/features/personal/home-v3/personal-home-v3-page.css";
import "@/features/personal/personal-top-bar-contextual.css";

/**
 * Design Studio live mounts of Home V3 navigation (same components as /personal/home).
 * Uses previewPathname (no nested MemoryRouter) so submenu active-ring can be exercised in Studio.
 */
export function HomeV3NavStudioPreview() {
  const { t } = useI18n();
  const studio = useOptionalDesignStudioControls();
  const osReduce = useReducedMotion();
  const reduceMotion = studio?.reducedMotionPreview || Boolean(osReduce);
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [dockMinimized, setDockMinimized] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const [previewPathname, setPreviewPathname] = useState(PERSONAL_HOME_V3_PATH);
  const scrollDemoRef = useRef<HTMLDivElement>(null);

  const primary = useMemo(() => buildHomeV3PrimaryNavItems(), []);
  const sidenav = useMemo(() => buildHomeV3SideNavTab(), []);
  const dockItems: ExitsMobileNavItem[] = useMemo(
    () => [
      ...primary.map((item) => ({
        id: item.id,
        label: t(item.labelKey),
        icon: item.icon,
        onSelect: () => {
          setActiveId(item.id);
          if (item.to) setPreviewPathname(item.to);
        },
      })),
      {
        id: sidenav.id,
        label: t(sidenav.labelKey),
        icon: sidenav.icon,
        accessory: true,
        ariaExpanded: moreOpen,
        ariaControls: "home-v3-more-sheet",
        ariaLabel: moreOpen ? t("shell.closeNavigation") : t("shell.openNavigation"),
        onSelect: () => {
          // Toggle SideNav drawer — Menu ↔ X; More is a dock route.
          setMoreOpen((open) => !open);
        },
      },
    ],
    [moreOpen, primary, sidenav, t],
  );

  return (
    <div className="flex flex-col gap-4" data-testid="home-v3-nav-studio-preview">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setCollapsed((v) => !v)}
          data-testid="home-v3-studio-toggle-collapse"
        >
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setMoreOpen((open) => !open)}
          data-testid="home-v3-studio-open-more"
          aria-expanded={moreOpen}
          aria-controls="home-v3-more-sheet"
        >
          {moreOpen ? "Close mobile SideNav" : "Open mobile SideNav"}
        </Button>
      </div>

      <div
        className="overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        data-testid="home-v3-studio-mobile-sidenav"
      >
        <p className="m-0 border-b border-border p-3 text-sm text-muted-foreground">
          Mobile Menu opens the <strong>same</strong> production{" "}
          <code>PersonalHomeV3Sidebar</code> as a left-side drawer. Floating Menu morphs to X;
          sharp 8% dim backdrop (no blur). Minimal account header + workspace switch footer.
        </p>
        <div className="flex flex-wrap gap-2 p-3">
          <Button
            type="button"
            size="sm"
            onClick={() => setMoreOpen(true)}
            data-testid="home-v3-studio-open-sidenav-drawer"
          >
            Open left SideNav drawer
          </Button>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        data-testid="home-v3-studio-topbar-home"
      >
        <p className="m-0 border-b border-border p-3 text-sm text-muted-foreground">
          Option B · 56px Home Top Bar — production <code>PersonalHomeGreetingBar</code> (greeting
          left · appearance · theme · avatar+chevron account menu). Demo menu — no real sign-out.
        </p>
        <div className="personal-top-bar personal-top-bar--home exits-shadcn-scope">
          <PersonalHomeGreetingBar
            displayName="Alex Rivera"
            greetingKey="personal.home.greetingAfternoon"
            avatarPhotoSrc={null}
            demo
          />
        </div>
        <div className="personal-top-bar personal-top-bar--home exits-shadcn-scope border-t border-border">
          <PersonalHomeGreetingBar
            displayName="Alexandra Extremely Long Display Name"
            greetingKey="personal.home.greetingMorning"
            avatarPhotoSrc={null}
            demo
          />
        </div>
      </div>

      <div
        className="overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        data-testid="home-v3-studio-topbar-page"
      >
        <p className="m-0 border-b border-border p-3 text-sm text-muted-foreground">
          Personal Top Bar contract — pages declare via <code>PageHeader</code> /{" "}
          <code>setHomeGreeting</code> only. Shell owns render + styles (
          <code>ext personal-topbar shell greeting|contextual|standard</code>).
        </p>
        <div className="personal-top-bar personal-top-bar--page personal-top-bar--contextual exits-shadcn-scope">
          <div className="personal-top-bar__page-header personal-top-bar__page-header--contextual">
            <PageHeaderView
              variant="compact"
              contextual
              title="Utang"
              backTo="/personal/home"
              backLabel="Home"
              backTestId="page-header-back-utang-hub"
              hostInShell={false}
            />
          </div>
        </div>
        <div className="personal-top-bar personal-top-bar--page personal-top-bar--contextual exits-shadcn-scope border-t border-border">
          <div className="personal-top-bar__page-header personal-top-bar__page-header--contextual">
            <PageHeaderView
              variant="compact"
              contextual
              title="To-do"
              backTo="/personal/home"
              backLabel="Home"
              backTestId="page-header-back-todo-hub"
              hostInShell={false}
              actions={
                <button
                  type="button"
                  className="personal-todo-hub__add"
                  aria-label="New to-do"
                  style={{
                    width: "2.5rem",
                    height: "2.5rem",
                    borderRadius: 999,
                    border: 0,
                    background: "var(--exs-primary, #0ea5e9)",
                    color: "#fff",
                    fontSize: "1.25rem",
                    lineHeight: 1,
                  }}
                >
                  +
                </button>
              }
            />
          </div>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        data-testid="home-v3-studio-sidebar-frame"
      >
        <SidebarProvider
          open={!collapsed}
          onOpenChange={(open) => setCollapsed(!open)}
          className="home-v3-shell home-v3-shell--studio-preview exits-shadcn-scope min-h-0 p-0"
          data-reduced-motion={reduceMotion ? "true" : "false"}
          style={
            {
              "--sidebar-width": "15rem",
              "--sidebar-width-icon": "4rem",
              minHeight: "22rem",
            } as CSSProperties
          }
        >
          <PersonalHomeV3Sidebar
            className="home-v3-sidebar--force-visible"
            unreadBadge="3"
            reduceMotion={reduceMotion}
            previewPathname={previewPathname}
            onPreviewNavigate={setPreviewPathname}
            accountPreview={{
              displayName: "Alex Rivera",
              accountType: t("personal.workspaceLabel"),
              photoSrc: null,
            }}
            demoCounts={{
              utang: "5",
              todo: "3",
              orders: "12",
            }}
            demoWorkspaceSwitch
          />
          <div className="home-v3-shell__main">
            <div
              className="home-v3-shell__content flex flex-col gap-3 p-4 text-sm text-muted-foreground"
              data-testid="home-v3-studio-route-label"
            >
              <p className="m-0">
                Minimal account header (76px) · workspace switch footer (60px) · Option A leading
                ring · Studio fixture counts are illustrative only. Active route:{" "}
                {previewPathname}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="home-v3-studio-activate-home"
                  onClick={() => setPreviewPathname(PERSONAL_HOME_V3_PATH)}
                >
                  Active: Home
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="home-v3-studio-activate-utang"
                  onClick={() => setPreviewPathname("/personal/utang")}
                >
                  Active: Utang
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="home-v3-studio-activate-notifications"
                  onClick={() => setPreviewPathname("/personal/notifications")}
                >
                  Active: Notifications
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  data-testid="home-v3-studio-activate-qr"
                  onClick={() => setPreviewPathname("/personal/my-qr")}
                >
                  Active: My QR
                </Button>
              </div>
            </div>
          </div>
        </SidebarProvider>
      </div>

      <div
        className="relative overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        style={{ minHeight: "7.5rem" }}
        data-testid="home-v3-studio-dock-frame"
      >
        <p className="m-0 p-3 text-sm text-muted-foreground">
          True floating overlay — wide expanded (viewport−24px, max 440px) / compact minimized.
          Five dock tabs (Home · Utang · To-do · Orders · More) + Menu accessory. Dock and Menu
          share equal height (60→48). Toggle minimize or scroll the demo panel — same production{" "}
          <code>ExitsMobileBottomNav</code>.
        </p>
        <div className="flex flex-wrap gap-2 px-3 pb-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setDockMinimized((v) => !v)}
            data-testid="home-v3-studio-toggle-dock-minimize"
          >
            {dockMinimized ? "Show expanded dock" : "Show minimized dock"}
          </Button>
        </div>
        <div
          className="home-v3-bottom-host home-v3-bottom-host--force-visible relative min-h-[6.5rem] bg-muted/30"
          data-studio-dock-minimized={dockMinimized ? "true" : "false"}
        >
          <ExitsMobileBottomNav
            items={dockItems}
            activeId={activeId}
            layoutId="home-v3-studio-dock"
            reduceMotion={reduceMotion}
            ariaLabel={t("personal.nav.aria")}
            testId="home-v3-studio-bottom-nav"
            surface="floating"
            hideOnDesktop={false}
            scrollMinimize={false}
            minimized={dockMinimized}
          />
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-[var(--exs-radius-card,1rem)] border border-border"
        data-testid="home-v3-studio-scroll-dock-demo"
      >
        <p className="m-0 border-b border-border p-3 text-sm text-muted-foreground">
          Interactive scroll-responsive dock — scroll this panel (shell scroller pattern). Down
          minimizes; up / top expands.
        </p>
        <div
          ref={scrollDemoRef}
          className="relative max-h-48 overflow-y-auto bg-muted/20"
          data-testid="home-v3-studio-scroll-owner"
        >
          <div className="space-y-3 p-3 pb-28 text-sm text-muted-foreground">
            <p className="m-0">Scroll down to minimize the floating dock.</p>
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i} className="m-0">
                Studio scroll sample row {i + 1} — PersonalShell primary scroller owns minimize in
                production.
              </p>
            ))}
          </div>
          <div className="pointer-events-none sticky bottom-0">
            <div className="pointer-events-auto">
              <ExitsMobileBottomNav
                items={dockItems}
                activeId={activeId}
                layoutId="home-v3-studio-scroll-dock"
                reduceMotion={reduceMotion}
                ariaLabel={t("personal.nav.aria")}
                testId="home-v3-studio-scroll-nav"
                surface="floating"
                hideOnDesktop={false}
                scrollContainerRef={scrollDemoRef}
                scrollMinimize
              />
            </div>
          </div>
        </div>
      </div>

      <SidebarProvider
        open
        className="contents"
        style={{ minHeight: 0 } as CSSProperties}
      >
        <PersonalHomeV3MoreSheet
          open={moreOpen}
          onOpenChange={setMoreOpen}
          unreadBadge="3"
          reduceMotion={reduceMotion}
          previewPathname={previewPathname}
          accountPreview={{
            displayName: "Alex Rivera",
            accountType: t("personal.workspaceLabel"),
            photoSrc: null,
          }}
          demoCounts={{
            utang: "5",
            todo: "3",
            orders: "12",
          }}
          demoWorkspaceSwitch
          onPreviewNavigate={(to) => {
            setPreviewPathname(to);
            const matched = primary.find((item) => item.to === to)?.id;
            if (matched) setActiveId(matched);
          }}
        />
      </SidebarProvider>
    </div>
  );
}
