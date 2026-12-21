import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildPersonalSidebarGroups } from "@/features/personal/personal-nav-config";
import { en } from "@/i18n/locales/en";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Premium Balanced shared SideNav", () => {
  const sidebar = read("features/personal/home-v3/PersonalHomeV3Sidebar.tsx");
  const more = read("features/personal/home-v3/PersonalHomeV3MoreSheet.tsx");
  const css = read("features/personal/home-v3/personal-home-v3-nav.css");

  it("keeps one shared SideNav for rail + left drawer", () => {
    expect(sidebar).toContain('presentation = "rail"');
    expect(sidebar).toContain('presentation === "drawer"');
    expect(more).toContain('side="left"');
    expect(more).toContain('presentation="drawer"');
    expect(more).toContain("showCloseButton={false}");
    expect(more).toContain('borderTopRightRadius: "var(--exs-radius-sidenav, 1.25rem)"');
  });

  it("locks Option A leading ring + submenu guide alignment (20px) and 180ms glide", () => {
    expect(css).toContain("--submenu-guide-width: 1.5px");
    expect(css).toContain("--submenu-guide-x: 20px");
    expect(css).toContain("--submenu-indicator-duration: 180ms");
    expect(css).toContain("grid-template-columns: 16px 22px minmax(0, 1fr) auto");
    expect(css).toContain("home-v3-sidebar__sub-surface--active");
    expect(sidebar).toContain("exitsTween.normal");
    expect(sidebar).toContain("ExitsNavActiveIndicator");
    expect(sidebar).toContain('layoutId="home-v3-main-ring"');
    expect(sidebar).toContain("layoutId={`home-v3-sub-ring-${groupId}`}");
    expect(sidebar).toContain("demoCounts");
    expect(sidebar).toContain("home-v3-sidebar-rail--collapsed");
    expect(sidebar).not.toContain("home-v3-sidebar-rail--truncated");
    expect(sidebar).toContain("CountBadge");
    expect(css).toContain("1.375rem; /* 22px */");
  });

  it("uses title-case group labels and minimal account identity from live session helpers", () => {
    expect(en["personal.more.group.commerce"]).toBe("Stores & Orders");
    expect(en["personal.more.group.social"]).toBe("People & Alerts");
    expect(en["personal.more.group.business"]).toBe("Settings & Business");
    expect(en["personal.workspaceLabel"]).toBe("Personal workspace");
    expect(sidebar).toContain("resolveUserDisplayName");
    expect(sidebar).toContain("home-v3-sidebar__account-row");
    expect(sidebar).toContain("home-v3-sidebar__switch-icon-wrap");
    expect(sidebar).not.toContain("Paul");
    expect(sidebar).not.toContain("ExItS");
    expect(sidebar).not.toContain("home-v3-sidebar__drawer-close");
    expect(sidebar).not.toContain("home-v3-sidebar__brand-mark");
    expect(more).toContain("isFloatingMoreControl");
    expect(more).toContain("exits-mobile-sidenav-backdrop");
    expect(more).toContain("modal={false}");
    expect(css).toContain("rgb(15 23 42 / 0.08)");
    expect(css).toContain("backdrop-filter: none");
    expect(css).toContain(".exits-mobile-sidenav-backdrop");
  });

  it("does not invent a second navigation config", () => {
    const groups = buildPersonalSidebarGroups();
    expect(groups.map((g) => g.id)).toEqual(["primary", "commerce", "social", "business"]);
    expect(sidebar).toContain("buildHomeV3SidebarGroups");
  });
});
