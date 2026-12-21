import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

function read(rel: string) {
  return readFileSync(resolve(rootDir, rel), "utf8");
}

describe("Personal appearance · theme · shell contract", () => {
  it("PersonalShell owns Silk + PersonalAppearanceHost and applies independent shapes", () => {
    const shell = read("features/personal/PersonalShell.tsx");
    expect(shell).toContain("PersonalAppearanceHost");
    expect(shell).toContain("ExitsSignatureBackground");
    expect(shell).toContain("showSignatureSilk = true");
    expect(shell).toContain("buttonShape: preferences.buttonShape");
    expect(shell).toContain("fieldShape: preferences.fieldShape");
    expect(shell).toContain("badgeShape: preferences.badgeShape");
    expect(shell).not.toContain("UiStandardsAppearanceHost");
  });

  it("ShellPreferences and Personal destinations prefer Personal Appearance Sheet", () => {
    const gear = read("components/exits/ShellPreferencesButton.tsx");
    const dest = read("features/preferences/usePreferencesDestinationClick.ts");
    const more = read("features/personal/more/PersonalMorePage.tsx");
    expect(gear).toContain("useOptionalPersonalAppearance");
    expect(gear).toContain("openAppearance");
    expect(dest).toContain("useOptionalPersonalAppearance");
    expect(more).toContain("personalAppearance?.openAppearance()");
    expect(more).not.toContain("openPreferences({");
  });

  it("production prefs keep independent button/field/badge shapes", () => {
    const prefs = read("lib/preferences/ui-preferences.ts");
    expect(prefs).toContain("buttonShape:");
    expect(prefs).toContain("fieldShape:");
    expect(prefs).toContain("badgeShape:");
    expect(prefs).toContain("applyComponentShapes");
    expect(prefs).toContain('UI_PREFERENCES_STORAGE_KEY = "exits.pos-client.ui-preferences.v1"');
  });

  it("Personal filter Tabs omit filled-pill; Home To-do keeps approved filled-pill preset", () => {
    const filterPaths = [
      "features/personal/todo/PersonalTodoTasklistUi.tsx",
      "features/personal/PeopleListSection.tsx",
      "features/personal/PersonalHubPages.tsx",
      "features/personal/utang/FinancialDirectionPage.tsx",
      "features/personal/InvitationsPage.tsx",
    ];
    for (const path of filterPaths) {
      expect(read(path)).not.toContain('appearance="filled-pill"');
    }
    const home = read("features/personal/home-v3/PersonalHomeV3Page.tsx");
    expect(home).toContain('data-testid="personal-home-v3-todo-tabs"');
    expect(home).toContain('appearance="filled-pill"');
  });
});
