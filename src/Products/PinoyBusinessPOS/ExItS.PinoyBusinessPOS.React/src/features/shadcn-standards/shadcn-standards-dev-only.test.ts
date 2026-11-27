import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("shadcn UI Standards is development-only", () => {
  it("registers the playground only behind import.meta.env.DEV and outside RequireSession", () => {
    const router = read("app/router.tsx");
    expect(router).not.toMatch(/import\s*\{\s*ShadcnUiStandardsPage\s*\}\s*from/);
    expect(router).toMatch(
      /const ShadcnUiStandardsPage = import\.meta\.env\.DEV\s*\?\s*lazy\(\(\) =>\s*import\("@\/features\/shadcn-standards\/ShadcnUiStandardsPage"\)/,
    );
    expect(router).toContain('path: "/ui-standards/shadcn"');
    expect(router).toContain('path: "/ui-standards/personal-concepts"');
    expect(router).toContain("...shadcnStandardsDevRoutes,");
    expect(router).toContain('path: "home", element: <PersonalHomePage />');
    expect(router).not.toContain("PersonalHomeV2Page");
    expect(router).not.toMatch(
      /\.\.\.uiStandardsDevRoutes[\s\S]*ui-standards\/shadcn/,
    );
  });

  it("keeps Personal concepts CSS scoped to the concepts feature", () => {
    expect(
      read("features/shadcn-standards/personal-concepts/PersonalConceptsPage.tsx"),
    ).toContain('import "@/features/shadcn-standards/personal-concepts/personal-concepts.css"');
    expect(read("styles/globals.css")).not.toContain("personal-concepts.css");
  });

  it("keeps playground CSS out of product feature imports", () => {
    expect(
      read("features/shadcn-standards/design-studio/DesignStudioPage.tsx"),
    ).toContain('import "@/features/shadcn-standards/shadcn-standards.css"');
    expect(read("features/shadcn-standards/ShadcnUiStandardsPage.tsx")).toContain(
      "DesignStudioPage",
    );
    const globals = read("styles/globals.css");
    expect(globals).not.toContain("shadcn-standards.css");
    expect(globals).not.toContain("design-studio.css");
  });

  it("gates the authenticated Design Studio header shortcut behind DEV", () => {
    const button = read("components/exits/ShellDesignStudioButton.tsx");
    expect(button).toMatch(/if\s*\(\s*!import\.meta\.env\.DEV\s*\)/);
    expect(button).toContain('"/ui-standards/shadcn"');
  });
});
