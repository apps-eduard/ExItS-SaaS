import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TABS_FILLED_PILL_APPEARANCE,
  TABS_FILLED_PILL_APPROVED_MOUNTS,
  TABS_FILLED_PILL_GLOBAL_DEFAULT_COMMAND,
  TABS_FILLED_PILL_RECIPE,
} from "@/features/ui-standards/tabs-filled-pill-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Tabs filled-pill global default", () => {
  it("locks command, appearance id, and soft-neutral recipe", () => {
    expect(TABS_FILLED_PILL_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext tabs filled-pill soft-neutral primary-indicator",
    );
    expect(TABS_FILLED_PILL_APPEARANCE).toBe("filled-pill");
    expect(TABS_FILLED_PILL_RECIPE.trackBackground).toBe("soft-neutral");
    expect(TABS_FILLED_PILL_RECIPE.trackBorder).toBe("none");
    expect(TABS_FILLED_PILL_RECIPE.selectedFill).toBe("solid-dynamic-primary");
    expect(TABS_FILLED_PILL_APPROVED_MOUNTS[0]).toContain("Home V3 To-do");
  });

  it("shared Tabs expose filled-pill and Home To-do uses it", () => {
    const tabs = read("components/shadcn/tabs.tsx");
    expect(tabs).toContain('"filled-pill"');
    expect(tabs).toContain("exits-tabs-list--filled-pill");

    const home = read("features/personal/home-v3/PersonalHomeV3Page.tsx");
    expect(home).toContain('appearance="filled-pill"');
    expect(home).toContain('data-testid="personal-home-v3-todo-tabs"');

    const studio = read(
      "features/shadcn-standards/design-studio/StudioTabsPlayground.tsx",
    );
    expect(studio).toContain('data-testid="studio-tabs-filled-pill"');
    expect(studio).toContain('appearance="filled-pill"');
  });

  it("design-system CSS uses soft neutral track with no border or elevation", () => {
    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain("exits-tabs-list--filled-pill");
    expect(ds).toMatch(
      /\.exits-tabs-list--filled-pill[\s\S]{0,400}?background:\s*var\(--exs-muted\)/,
    );
    expect(ds).toMatch(
      /\.exits-tabs-list--filled-pill[\s\S]{0,280}?border:\s*none/,
    );
    expect(ds).toMatch(
      /\.exits-tabs-list--filled-pill[\s\S]{0,320}?box-shadow:\s*none/,
    );
  });
});
