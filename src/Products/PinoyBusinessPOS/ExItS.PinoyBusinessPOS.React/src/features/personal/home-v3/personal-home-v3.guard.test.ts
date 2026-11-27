import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Personal Home (V3) route guards", () => {
  it("registers canonical /personal/home and redirects legacy /personal/home-v3", () => {
    const router = read("app/router.tsx");
    expect(router).toContain('path: "home", element: <PersonalHomePage />');
    expect(router).toContain(
      '{ path: "home-v3", element: <Navigate to="/personal/home" replace /> }',
    );
    expect(router).toContain(
      '{ index: true, element: <Navigate to="/personal/home" replace /> }',
    );
    expect(router).not.toContain("PersonalHomeV2Page");
    expect(router).not.toContain("PersonalHomeFintechPage");
  });

  it("PersonalShell owns Top Bar, mobile dock, V3 sidebar, and primary scroll", () => {
    const shell = read("features/personal/PersonalShell.tsx");
    expect(shell).toContain("PersonalMobileBottomNav");
    expect(shell).toContain("PersonalHomeV3MoreSheet");
    expect(shell).toContain("personal-mobile-bottom-slot");
    expect(shell).toContain("PersonalHomeV3Sidebar");
    expect(shell).toContain("SidebarProvider");
    expect(shell).toContain("PersonalTopBar");
    expect(shell).toContain("PersonalPageChromeProvider");
    expect(shell).toContain("PersonalScrollRestoration");
    expect(shell).toContain("PersonalPageTransition");
    expect(shell).toContain("resolvePersonalShellLayout");
    expect(shell).toContain("personal-shell-scroll");
    expect(shell).toContain("data-primary-scroll");
    expect(shell).toContain("data-header-behavior");
    expect(shell).toContain("data-reserve-mobile-dock");
    expect(shell).not.toContain("PersonalBottomNav");
    expect(shell).not.toContain("PersonalSidebar");
    expect(shell).toContain("isPersonalHomePath");
    const homeShell = read("features/personal/home-v3/PersonalHomeV3Shell.tsx");
    expect(homeShell).not.toContain("PersonalHomeV3BottomNav");
    expect(homeShell).not.toContain("PersonalMobileBottomNav");
    expect(homeShell).not.toContain("PersonalHomeV3MoreSheet");
    expect(homeShell).not.toContain("PersonalHomeV3Sidebar");
    expect(homeShell).not.toContain("SidebarProvider");
    expect(homeShell).toContain("home-v3-shell--content-only");
    const homePage = read("features/personal/home-v3/PersonalHomeV3Page.tsx");
    expect(homePage).toContain("setHomeGreeting");
    expect(homePage).not.toContain("personal-home-v3-theme-toggler");
    const navCss = read("features/personal/home-v3/personal-home-v3-nav.css");
    expect(navCss).toContain("overflow: visible");
    expect(navCss).not.toMatch(
      /\.home-v3-shell__content\s*\{[^}]*overflow:\s*auto/s,
    );
  });

  it("derives V3 nav from personal-nav-config at canonical home href", () => {
    const nav = read("features/personal/home-v3/personal-home-v3-nav.ts");
    expect(nav).toContain("PERSONAL_PRIMARY_NAV_ITEMS");
    expect(nav).toContain("buildPersonalSidebarGroups");
    expect(nav).toContain("PERSONAL_HOME_V3_PATH");
    expect(nav).toContain("PERSONAL_HOME_HREF");
    const href = read("features/shell/shell-home-href.ts");
    expect(href).toContain('export const PERSONAL_HOME_HREF = "/personal/home"');
  });

  it("mounts V3 nav preview inside the unified Navigation Studio section", () => {
    const studio = read("features/shadcn-standards/design-studio/StudioSections.tsx");
    expect(studio).toContain("HomeV3NavStudioPreview");
    expect(studio).toContain('section === "navigation"');
  });

  it("keeps V3 CSS imported from PersonalShell (single owner)", () => {
    expect(read("features/personal/PersonalShell.tsx")).toContain(
      'import "@/features/personal/home-v3/personal-home-v3-nav.css"',
    );
    expect(read("styles/globals.css")).not.toContain("personal-home-v3-nav.css");
  });

  it("Home V3 desktop sidebar uses official Animate UI shadcn Sidebar via PersonalShell", () => {
    const sidebar = read("features/personal/home-v3/PersonalHomeV3Sidebar.tsx");
    const shell = read("features/personal/PersonalShell.tsx");
    expect(sidebar).toContain('from "@/components/shadcn/sidebar"');
    expect(sidebar).toContain("SidebarMenuButton");
    expect(sidebar).toContain('from "@/components/shadcn/collapsible"');
    expect(shell).toContain("SidebarProvider");
    expect(shell).toContain("PersonalHomeV3Sidebar");
    expect(read("components/shadcn/sidebar.tsx")).toContain(
      "@animate-ui/react/primitives/effects/highlight",
    );
    expect(read("components/shadcn/collapsible.tsx")).toContain(
      "@animate-ui/react/primitives/radix-ui",
    );
  });
});
