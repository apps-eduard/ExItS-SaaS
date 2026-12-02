import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  APPEARANCE_AUTO_CSS_VARS,
  APPEARANCE_AUTO_FAMILIES,
  APPEARANCE_AUTO_GLOBAL_DEFAULT_COMMAND,
  APPEARANCE_SHAPE_DEFAULT,
  APPEARANCE_STRUCTURAL_CSS_VARS,
} from "@/features/ui-standards/appearance-auto-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Appearance Auto global default", () => {
  it("locks Auto command and families", () => {
    expect(APPEARANCE_AUTO_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext appearance auto global-default",
    );
    expect(APPEARANCE_SHAPE_DEFAULT).toBe("auto");
    expect([...APPEARANCE_AUTO_FAMILIES]).toEqual(["button", "field", "badge"]);
    expect(APPEARANCE_AUTO_CSS_VARS.button).toBe("--exs-radius-button");
    expect(APPEARANCE_AUTO_CSS_VARS.field).toBe("--exs-radius-field");
    expect(APPEARANCE_AUTO_CSS_VARS.badge).toBe("--exs-radius-badge");
    expect(APPEARANCE_STRUCTURAL_CSS_VARS).toContain("--exs-radius-overlay");
  });

  it("maps legacy data-control-shape to Button radius only (independent Field/Badge via applyComponentShapes)", () => {
    const ds = read("styles/exits-2030-design-system.css");
    for (const shape of ["square", "standard", "soft", "pill"] as const) {
      const block = ds.match(
        new RegExp(
          `\\[data-control-shape="${shape}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`,
        ),
      );
      expect(block?.[1], shape).toBeTruthy();
      expect(block?.[1]).toContain("--exs-radius-button:");
      expect(block?.[1]).not.toContain("--exs-radius-field:");
      expect(block?.[1]).not.toContain("--exs-radius-badge:");
    }
    expect(ds).toMatch(
      /\[data-control-shape="pill"\][\s\S]*?--exs-radius-button:\s*9999px/,
    );
    expect(ds).toMatch(
      /\[data-control-shape="soft"\][\s\S]*?--exs-radius-button:\s*0\.75rem/,
    );
    const prefs = read("lib/preferences/ui-preferences.ts");
    expect(prefs).toContain("applyComponentShapes");
    expect(prefs).toContain("buttonShape");
    expect(prefs).toContain("fieldShape");
    expect(prefs).toContain("badgeShape");
  });

  it("keeps shared component shape defaults on Auto", () => {
    expect(read("components/shadcn/button.tsx")).toMatch(/shape\s*=\s*"auto"/);
    expect(read("components/shadcn/input.tsx")).toMatch(/shape\s*=\s*"auto"/);
    /* Textarea is Soft-locked (radius 12) — never Auto/Pill with Field Shape prefs */
    expect(read("components/shadcn/textarea.tsx")).toMatch(
      /TEXTAREA_FIXED_SHAPE:\s*ExitsShapeProp\s*=\s*"soft"/,
    );
    expect(read("components/shadcn/textarea.tsx")).toMatch(
      /shape\s*=\s*TEXTAREA_FIXED_SHAPE/,
    );
    expect(read("components/exits/ExitsLargeCurrencyInput.tsx")).toMatch(
      /shape\s*=\s*"auto"/,
    );
    expect(read("components/exits/ExitsExpandableSearch.tsx")).toContain(
      "shape = EXPANDABLE_SEARCH_GLOBAL_SHAPE",
    );
    expect(read("features/ui-standards/expandable-search-global-default.ts")).toContain(
      'EXPANDABLE_SEARCH_GLOBAL_SHAPE = "auto"',
    );
  });

  it("prevents accidental Personal Expandable Search pill locks", () => {
    const personalFiles = [
      "features/personal/PeopleListSection.tsx",
      "features/personal/PersonalHubPages.tsx",
      "features/personal/todo/PersonalTodoPages.tsx",
      "features/personal/utang/FinancialDirectionPage.tsx",
      "features/personal/utang/UtangAccountDetailsView.tsx",
    ];
    for (const file of personalFiles) {
      const src = read(file);
      expect(src, file).toContain("ExitsExpandableSearch");
      expect(src, file).not.toMatch(
        /ExitsExpandableSearch[\s\S]{0,200}shape=["']pill["']/,
      );
    }
  });
});
