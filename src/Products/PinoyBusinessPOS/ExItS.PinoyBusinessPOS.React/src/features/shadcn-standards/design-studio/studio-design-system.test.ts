import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  applyPersonalDesignSystemDocument,
  applyStudioDesignSystemDocument,
  clearPersonalDesignSystemDocument,
  clearStudioDesignSystemDocument,
  EXITS_DESIGN_SYSTEM_ATTR,
  EXITS_DESIGN_SYSTEM_VALUE,
  EXS_PRIMARY_ATTR,
  EXS_THEME_ATTR,
  mapPrimaryPreferenceToExs,
  PERSONAL_DS_OWNER_ATTR,
  resolveExsTheme,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { buildStudioShapeCssVars } from "@/features/shadcn-standards/design-studio/studio-shapes";
import {
  applyTheme,
  applyUiPreferences,
  defaultUiPreferences,
  writeUiPreferences,
} from "@/lib/preferences/ui-preferences";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("2030 design-system boundary", () => {
  afterEach(() => {
    clearStudioDesignSystemDocument();
    applyUiPreferences(defaultUiPreferences);
  });

  it("resolves system theme without writing legacy data-theme", () => {
    expect(resolveExsTheme("light")).toBe("light");
    expect(resolveExsTheme("dark")).toBe("dark");
  });

  it("scopes Studio theme/palette on data-exs-* without mutating legacy primary", () => {
    document.documentElement.dataset.primary = "green";
    document.documentElement.dataset.theme = "light";

    applyStudioDesignSystemDocument({
      theme: "dark",
      palette: "violet",
      shapeVars: buildStudioShapeCssVars({
        buttonShape: "pill",
        fieldShape: "soft",
        badgeShape: "pill",
        cardShape: "soft",
        overlayShape: "soft",
      }),
    });

    expect(document.documentElement.getAttribute(EXITS_DESIGN_SYSTEM_ATTR)).toBe(
      EXITS_DESIGN_SYSTEM_VALUE,
    );
    expect(document.documentElement.getAttribute(EXS_THEME_ATTR)).toBe("dark");
    expect(document.documentElement.getAttribute(EXS_PRIMARY_ATTR)).toBe("violet");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.dataset.primary).toBe("green");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.style.getPropertyValue("--exs-radius-button")).toBe("9999px");
  });

  it("clears Studio scope and restores preferences attrs on teardown", () => {
    const prefs = { ...defaultUiPreferences, primaryColor: "teal" as const, theme: "light" as const };
    writeUiPreferences(prefs);
    applyUiPreferences(prefs);
    applyStudioDesignSystemDocument({
      theme: "dark",
      palette: "orange",
      shapeVars: buildStudioShapeCssVars({
        buttonShape: "soft",
        fieldShape: "soft",
        badgeShape: "pill",
        cardShape: "soft",
        overlayShape: "soft",
      }),
    });

    clearStudioDesignSystemDocument();

    expect(document.documentElement.getAttribute(EXITS_DESIGN_SYSTEM_ATTR)).toBeNull();
    expect(document.documentElement.getAttribute(EXS_THEME_ATTR)).toBeNull();
    expect(document.documentElement.getAttribute(EXS_PRIMARY_ATTR)).toBeNull();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    // Production independent shapes restored via applyUiPreferences (Soft button default).
    expect(document.documentElement.style.getPropertyValue("--exs-radius-button")).toBe("0.75rem");
    expect(document.documentElement.dataset.primary).toBe("teal");
  });

  it("keeps globals import order: exits-shadcn then exits-2030 design system", () => {
    const globals = read("styles/globals.css");
    const shadcn = globals.indexOf('./exits-shadcn.css');
    const exs = globals.indexOf('./exits-2030-design-system.css');
    expect(shadcn).toBeGreaterThan(-1);
    expect(exs).toBeGreaterThan(shadcn);
  });

  it("documents ownership boundary file", () => {
    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain("--exs-primary");
    expect(ds).toContain("--exs-border");
    expect(ds).toContain('[data-exits-design-system="shadcn"]');
    // Must beat globals.css :root / [data-theme="light"] for portaled Drawer tokens
    expect(ds).toContain('html[data-exits-design-system="shadcn"]');
    expect(ds).toContain("--color-primary: var(--exs-primary)");
    expect(ds).toContain("--exits-bg: var(--exs-background)");
    expect(ds).toContain("--exs-state-hover");
    expect(ds).toContain("--exs-state-selected");
    expect(ds).toContain("--exs-font-sans");
    expect(ds).toContain("--exs-type-page-size");
    expect(ds).toContain("@fontsource-variable/inter");
  });

  it("activates Tailwind dark variant for data-exs-theme", () => {
    const bridge = read("styles/exits-shadcn.css");
    expect(bridge).toContain('data-exs-theme="dark"');
    expect(bridge).toContain("@custom-variant dark");
  });

  it("applyTheme syncs resolved .dark with stored preference", () => {
    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    applyTheme("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("maps rose primary into the 2030 palette set", () => {
    expect(mapPrimaryPreferenceToExs("rose")).toBe("rose");
    expect(mapPrimaryPreferenceToExs("teal")).toBe("teal");
  });

  it("keeps PersonalShell DS ownership when Studio tears down", () => {
    applyPersonalDesignSystemDocument({ theme: "light", primaryColor: "teal" });
    expect(document.documentElement.getAttribute(PERSONAL_DS_OWNER_ATTR)).toBe("true");
    expect(document.documentElement.getAttribute(EXS_PRIMARY_ATTR)).toBe("teal");

    applyStudioDesignSystemDocument({
      theme: "dark",
      palette: "violet",
      shapeVars: buildStudioShapeCssVars({
        buttonShape: "soft",
        fieldShape: "soft",
        badgeShape: "pill",
        cardShape: "soft",
        overlayShape: "soft",
      }),
    });
    expect(document.documentElement.getAttribute(EXS_THEME_ATTR)).toBe("dark");

    clearStudioDesignSystemDocument();
    expect(document.documentElement.getAttribute(PERSONAL_DS_OWNER_ATTR)).toBe("true");
    expect(document.documentElement.getAttribute(EXITS_DESIGN_SYSTEM_ATTR)).toBe(
      EXITS_DESIGN_SYSTEM_VALUE,
    );
    expect(document.documentElement.getAttribute(EXS_THEME_ATTR)).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    clearPersonalDesignSystemDocument();
    expect(document.documentElement.getAttribute(PERSONAL_DS_OWNER_ATTR)).toBeNull();
    expect(document.documentElement.getAttribute(EXITS_DESIGN_SYSTEM_ATTR)).toBeNull();
  });
});
