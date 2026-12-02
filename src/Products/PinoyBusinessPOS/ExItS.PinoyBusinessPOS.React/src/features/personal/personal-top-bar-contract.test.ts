import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PERSONAL_TOP_BAR_CONTRACT,
  PERSONAL_TOP_BAR_DEFAULT_COMMAND,
  resolvePersonalTopBarGlobalActions,
  resolvePersonalTopBarMode,
  resolvePersonalTopBarVisibility,
} from "@/features/personal/personal-top-bar-contract";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Personal Top Bar contract", () => {
  it("locks owner, modes, and declaration APIs", () => {
    expect(PERSONAL_TOP_BAR_CONTRACT.owner).toBe("PersonalTopBar");
    expect(PERSONAL_TOP_BAR_CONTRACT.command).toBe(PERSONAL_TOP_BAR_DEFAULT_COMMAND);
    expect(PERSONAL_TOP_BAR_CONTRACT.modes).toEqual(["greeting", "contextual", "standard"]);
    expect(PERSONAL_TOP_BAR_CONTRACT.declaration.page).toBe("PageHeader");
    expect(PERSONAL_TOP_BAR_CONTRACT.declaration.greeting).toBe("setHomeGreeting");
    expect(PERSONAL_TOP_BAR_CONTRACT.declaration.extension).toBe(
      "PersonalTopBarExtension",
    );
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.transitionMs).toBe(0);
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.scrolledSurface).toBe("transparent");
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.silkCover).toBe("synchronized");
    expect(PERSONAL_TOP_BAR_CONTRACT.extensionCommand).toContain("silk-stationary");
    expect(PERSONAL_TOP_BAR_CONTRACT.contextualPageHeader.variant).toBe("compact");
    expect(PERSONAL_TOP_BAR_CONTRACT.contextualPageHeader.backTestIdPrefix).toBe(
      "page-header-back-",
    );
  });

  it("resolves mode from home vs contextual vs standard", () => {
    expect(resolvePersonalTopBarMode({ isHome: true, pageHeader: null })).toBe("greeting");
    expect(
      resolvePersonalTopBarMode({ isHome: false, pageHeader: { contextual: true } }),
    ).toBe("contextual");
    expect(resolvePersonalTopBarMode({ isHome: false, pageHeader: null })).toBe("standard");
    expect(
      resolvePersonalTopBarMode({ isHome: false, pageHeader: { contextual: false } }),
    ).toBe("standard");
  });

  it("resolves visibility from route and page flags", () => {
    expect(resolvePersonalTopBarVisibility({})).toBe("show");
    expect(resolvePersonalTopBarVisibility({ hideTopBarRoute: true })).toBe("hide");
    expect(
      resolvePersonalTopBarVisibility({ pageHeader: { topBarVisible: false } }),
    ).toBe("hide");
    expect(
      resolvePersonalTopBarVisibility({ pageHeader: { topBarVisible: true } }),
    ).toBe("show");
  });

  it("locks global action visibility matrix (Home-only vs focused Home)", () => {
    expect(
      resolvePersonalTopBarGlobalActions({ mode: "greeting", navigationMode: "standard" }),
    ).toEqual({
      connectionSync: true,
      notifications: true,
      preferences: true,
      avatar: true,
      home: false,
    });
    expect(
      resolvePersonalTopBarGlobalActions({ mode: "standard", navigationMode: "standard" }),
    ).toEqual({
      connectionSync: false,
      notifications: true,
      preferences: false,
      avatar: false,
      home: false,
    });
    expect(
      resolvePersonalTopBarGlobalActions({ mode: "contextual", navigationMode: "standard" }),
    ).toEqual({
      connectionSync: false,
      notifications: false,
      preferences: false,
      avatar: false,
      home: false,
    });
    expect(
      resolvePersonalTopBarGlobalActions({ mode: "contextual", navigationMode: "focused" }),
    ).toEqual({
      connectionSync: false,
      notifications: false,
      preferences: false,
      avatar: false,
      home: true,
    });
    expect(
      resolvePersonalTopBarGlobalActions({ mode: "standard", navigationMode: "focused" }),
    ).toEqual({
      connectionSync: false,
      notifications: true,
      preferences: false,
      avatar: false,
      home: true,
    });
    expect(PERSONAL_TOP_BAR_CONTRACT.globalActions.homeOnly).toEqual([
      "connectionSync",
      "preferences",
      "avatar",
    ]);
    expect(PERSONAL_TOP_BAR_CONTRACT.declaration.leaveGuard).toBe("setNavigationLeaveGuard");
  });

  it("keeps shared Top Bar CSS under PersonalTopBar (not page chunks)", () => {
    const topBar = read("features/personal/PersonalTopBar.tsx");
    const css = read("features/personal/personal-top-bar-contextual.css");
    const extensionCss = read("features/personal/personal-top-bar-extension.css");
    const todoCss = read("features/personal/todo/personal-todo-clean-list.css");
    const homeCss = read("features/personal/home-v3/personal-home-v3-page.css");
    expect(topBar).toContain("personal-top-bar-contextual.css");
    expect(topBar).toContain("personal-top-bar-extension.css");
    expect(topBar).toContain("resolvePersonalTopBarMode");
    expect(topBar).toContain("resolvePersonalTopBarGlobalActions");
    expect(topBar).toContain("navigationMode");
    expect(topBar).toContain("topBarExtension");
    expect(topBar).toContain("navigationLeaveGuard");
    expect(topBar).toContain("onBeforeNavigate");
    expect(topBar).toContain("ShellNotificationButton");
    expect(topBar).toContain("ShellConnectionButton");
    expect(css).toContain(".personal-top-bar--contextual");
    expect(css).toContain(".personal-top-bar--home");
    expect(css).toContain('a[data-testid^="page-header-back"]');
    expect(css).toContain(".page-header__trailing .exits-more-button");
    expect(css).toContain("width: 2.5rem !important");
    expect(extensionCss).toContain(".personal-top-bar__extension");
    expect(extensionCss).toContain("personal-top-bar__silk-cover");
    expect(extensionCss).toContain("transparent !important");
    expect(topBar).toContain("PersonalTopBarSilkCover");
    expect(todoCss).not.toContain(".personal-top-bar--contextual {");
    expect(homeCss).not.toContain(".personal-top-bar--home {");
    expect(homeCss).not.toContain(".personal-top-bar__page-header {");
  });

  it("clears greeting on leave-home without racing pageHeader / extension registration", () => {
    const chrome = read("features/personal/personal-page-chrome.tsx");
    expect(chrome).toContain("setHomeGreetingState(null)");
    expect(chrome).toContain("setTopBarExtension");
    expect(chrome).not.toMatch(
      /useEffect\(\(\)\s*=>\s*\{\s*setPageHeaderState\(null\)/,
    );
    expect(chrome).not.toMatch(
      /useEffect\(\(\)\s*=>\s*\{\s*setTopBarExtensionState\(null\)/,
    );
  });
});
