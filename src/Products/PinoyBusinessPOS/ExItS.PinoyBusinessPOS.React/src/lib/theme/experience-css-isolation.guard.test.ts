import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  allowBusinessOppositeOwner,
  allowPersonalOppositeOwner,
} from "./experience-css-legacy-exceptions";
import {
  collectImports,
  collectKeyframes,
  collectRootTokenOverrides,
  parseCssSelectors,
  playgroundLeakSelectors,
  scanExperienceFolderCss,
  unscopedExperienceSelectors,
} from "./experience-css-scan";

const reactRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const repoRoot = resolve(reactRoot, "../../../../..");
const stylesRoot = resolve(reactRoot, "styles");
const baseline = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "experience-css-globals-baseline.json"), "utf8"),
) as { hash: string; count: number; selectors: string[] };

function cssFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".css"))
    .map((name) => join(dir, name));
}

function read(path: string): string {
  return readFileSync(path, "utf8");
}

describe("Stage 1.2 CSS isolation guards", () => {
  it("detects deliberately leaking Personal CSS", () => {
    const issues = scanExperienceFolderCss(
      "personal/leak.css",
      ".admin-shell { color: red; }\n.operations-shell .sell-floor { display: block; }",
      "personal",
    );
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.some((issue) => issue.selector?.includes(".admin-shell"))).toBe(true);
  });

  it("detects deliberately leaking Business CSS", () => {
    const issues = scanExperienceFolderCss(
      "business/leak.css",
      ".personal-shell { color: blue; }\n.utang-money-page { display: grid; }",
      "business",
    );
    expect(issues.length).toBeGreaterThan(0);
  });

  it("detects grouped and nested leaking selectors", () => {
    const grouped = parseCssSelectors(
      "leak.css",
      ".personal-shell, .admin-shell { color: red; }",
    );
    expect(grouped.map((item) => item.owner).sort()).toEqual(["business", "personal"]);

    const nested = parseCssSelectors(
      "nested.css",
      ".personal-shell { .sell-floor { color: red; } }",
    );
    expect(nested.some((item) => item.owner === "unknown" && item.selector.includes(".sell-floor"))).toBe(
      true,
    );
  });

  it("detects :root token overrides and cross-folder imports", () => {
    expect(collectRootTokenOverrides(":root { --exits-primary: #f0f; }", "leak.css")).toEqual([
      ":root { --exits-primary }",
    ]);
    const issues = scanExperienceFolderCss(
      "personal/leak.css",
      '@import "../business/index.css";\n.personal-shell { color: red; }',
      "personal",
    );
    expect(issues.some((issue) => issue.message.includes("imports Business"))).toBe(true);
  });

  it("Personal style folder does not import or select Business chrome except documented leftovers", () => {
    const offenders: string[] = [];
    for (const file of cssFiles(resolve(stylesRoot, "personal"))) {
      const rel = relative(reactRoot, file).replace(/\\/g, "/");
      const issues = scanExperienceFolderCss(rel, read(file), "personal", {
        allowOppositeOwner: (selector) => allowPersonalOppositeOwner(rel, selector),
      });
      offenders.push(...issues.map((issue) => `${issue.file}: ${issue.message} (${issue.selector ?? ""})`));
    }
    expect(offenders).toEqual([]);
  });

  it("Business style folder does not import or select Personal chrome except documented QA class names", () => {
    const offenders: string[] = [];
    for (const file of cssFiles(resolve(stylesRoot, "business"))) {
      const rel = relative(reactRoot, file).replace(/\\/g, "/");
      const issues = scanExperienceFolderCss(rel, read(file), "business", {
        allowOppositeOwner: () => allowBusinessOppositeOwner(rel),
      });
      offenders.push(...issues.map((issue) => `${issue.file}: ${issue.message} (${issue.selector ?? ""})`));
    }
    expect(offenders).toEqual([]);
  });

  it("globals.css gains no new unscoped experience selectors", () => {
    const current = unscopedExperienceSelectors(
      "globals.css",
      read(resolve(stylesRoot, "globals.css")),
    );
    const hash = createHash("sha256").update(current.join("\n")).digest("hex");
    const added = current.filter((selector) => !baseline.selectors.includes(selector));
    expect(added, added.slice(0, 12).join(" | ")).toEqual([]);
    expect(current.length).toBe(baseline.count);
    expect(hash).toBe(baseline.hash);
  });

  it("Personal and Business folders do not share @keyframes names", () => {
    const personal = cssFiles(resolve(stylesRoot, "personal")).flatMap((file) =>
      collectKeyframes(read(file), file),
    );
    const business = cssFiles(resolve(stylesRoot, "business")).flatMap((file) =>
      collectKeyframes(read(file), file),
    );
    const overlap = personal.filter((name) => business.includes(name));
    expect(overlap).toEqual([]);
  });

  it("experience folders do not override document --exits-* tokens", () => {
    const hits = [
      ...cssFiles(resolve(stylesRoot, "personal")),
      ...cssFiles(resolve(stylesRoot, "business")),
    ].flatMap((file) => collectRootTokenOverrides(read(file), file));
    expect(hits).toEqual([]);
  });

  it("UI Standards playground CSS stays playground-scoped", () => {
    const files = [
      "features/ui-standards/ui-standards.css",
      "features/ui-standards/org-enterprise-hybrid-glass/org-enterprise-hybrid-glass.css",
      "features/ui-standards/org-enterprise-hybrid-glass/org-ehg-product.css",
    ];
    const leaks = files.flatMap((rel) =>
      playgroundLeakSelectors(rel, read(resolve(reactRoot, rel))).map((selector) => `${rel}: ${selector}`),
    );
    expect(leaks).toEqual([]);
  });

  it("portaled overlays copy the active experience attribute", () => {
    const files = [
      "components/exits/ExitsModal.tsx",
      "components/exits/ConfirmActionDialog.tsx",
      "components/exits/SideDrawer.tsx",
      "components/ui/dropdown-menu.tsx",
    ];
    for (const rel of files) {
      const src = read(resolve(reactRoot, rel));
      expect(src, rel).toContain("useExitsExperience");
      expect(src, rel).toContain("EXITS_EXPERIENCE_ATTR");
    }
  });

  it("legacy Glass Cursor rules are not always-applied mandatory styling", () => {
    const rulesDir = resolve(repoRoot, ".cursor/rules");
    const names = readdirSync(rulesDir).filter(
      (name) =>
        name.startsWith("exits-soft-glass-") ||
        name.startsWith("exits-org-ehg-") ||
        name === "exits-org-ehg-qa-glass.mdc",
    );
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const text = read(join(rulesDir, name));
      expect(text, name).toMatch(/alwaysApply:\s*false/);
      expect(text, name).toMatch(/LEGACY REFERENCE ONLY/);
    }
    const priority = read(join(rulesDir, "exits-component-priority.mdc"));
    expect(priority).not.toMatch(/New inputs\/searches use `ExitsOrgEhgInput`/);
    expect(priority).toContain("EXITS_UI_STANDARD.md");
  });
});

describe("Stage 1.2 CSS scanner shared imports", () => {
  it("globals.css imports shared, personal, and business indexes only as ownership entries", () => {
    const imports = collectImports(read(resolve(stylesRoot, "globals.css")), "globals.css");
    expect(imports).toEqual(
      expect.arrayContaining(["./shared/index.css", "./personal/index.css", "./business/index.css"]),
    );
  });

  it("shared experience token layer does not import Personal or Business presentation", () => {
    const imports = collectImports(read(resolve(stylesRoot, "shared/index.css")), "shared/index.css");
    expect(imports.some((item) => item.includes("personal") || item.includes("business"))).toBe(false);
    expect(statSync(resolve(stylesRoot, "shared/experience-tokens.css")).isFile()).toBe(true);
  });
});
