import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Personal Home V2 preview is development-only", () => {
  it("registers /personal/home-v2 only behind import.meta.env.DEV", () => {
    const router = read("app/router.tsx");
    expect(router).toMatch(
      /const PersonalHomeV2Page = import\.meta\.env\.DEV\s*\?\s*lazy\(\(\) =>\s*import\("@\/features\/personal\/home-v2\/PersonalHomeV2Page"\)/,
    );
    expect(router).toContain('path: "home-v2"');
    expect(router).toContain("...(PersonalHomeV2Page");
    expect(router).not.toMatch(
      /import\s*\{\s*PersonalHomeV2Page\s*\}\s*from\s*"@\/features\/personal\/home-v2\/PersonalHomeV2Page"/,
    );
  });

  it("keeps V2 CSS scoped to the feature (not globals)", () => {
    expect(read("features/personal/home-v2/PersonalHomeV2Page.tsx")).toContain(
      'import "@/features/personal/home-v2/personal-home-v2.css"',
    );
    expect(read("styles/globals.css")).not.toContain("personal-home-v2.css");
  });

  it("uses live Personal APIs and does not invent balances", () => {
    const page = read("features/personal/home-v2/PersonalHomeV2Page.tsx");
    const model = read("features/personal/home-v2/use-personal-home-v2-model.ts");
    expect(model).toContain("getPersonalDashboard");
    expect(model).toContain("loadStoresToPayPreview");
    expect(page).toContain("MoneyDisplay");
    expect(page).toContain("PersonalHomeKpiStrip");
    expect(page).toContain("dashboard={dashboard}");
    expect(page).toContain("showToolbar={false}");
    expect(page).toContain("personal-home-v2__hero-kpis");
    expect(page).toContain("personal.nav.more");
    expect(page).toContain("openNav");
    expect(page).toContain('surface="solid"');
    expect(page).not.toContain("usePersonalHomeSurfaceStyle");
    expect(page).not.toContain("onSurfaceStyleChange");
    expect(page).not.toMatch(/₱9,?170|Available Balance|fake balance/i);
  });

  it("does not replace the production /personal index route", () => {
    const router = read("app/router.tsx");
    expect(router).toContain("{ index: true, element: <PersonalHomePage /> }");
  });
});
