import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const reactRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const stylesRoot = resolve(reactRoot, "styles");
const personalStyles = resolve(stylesRoot, "personal");
const businessStyles = resolve(stylesRoot, "business");

function walkTsFiles(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === "test-results") continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkTsFiles(full, acc);
      continue;
    }
    if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts") && !name.endsWith(".test.tsx")) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Stage 1 experience architecture guards", () => {
  it("owns shared / personal / business style folders", () => {
    expect(statSync(resolve(stylesRoot, "shared")).isDirectory()).toBe(true);
    expect(statSync(personalStyles).isDirectory()).toBe(true);
    expect(statSync(businessStyles).isDirectory()).toBe(true);
    expect(readFileSync(resolve(stylesRoot, "globals.css"), "utf8")).toContain(
      '@import "./shared/index.css"',
    );
    expect(readFileSync(resolve(stylesRoot, "globals.css"), "utf8")).toContain(
      '@import "./personal/index.css"',
    );
    expect(readFileSync(resolve(stylesRoot, "globals.css"), "utf8")).toContain(
      '@import "./business/index.css"',
    );
  });

  it("PersonalShell does not use Business admin-shell presentation classes", () => {
    const src = readFileSync(resolve(reactRoot, "features/personal/PersonalShell.tsx"), "utf8");
    expect(src).toContain("EXITS_EXPERIENCE_ATTR");
    expect(src).toContain('experience="personal"');
    expect(src).toContain("ExitsExperienceProvider");
    // Comments may mention admin-shell; className string literals must not.
    const classLiterals = [...src.matchAll(/["'`]([^"'`\n]+)["'`]/g)].map((m) => m[1]);
    expect(classLiterals.some((s) => /\badmin-shell\b/.test(s))).toBe(false);
    expect(classLiterals.some((s) => s.includes("admin-shell__"))).toBe(false);
    expect(classLiterals.some((s) => s.includes("admin-sidebar-rail"))).toBe(false);
  });

  it("PersonalSidebar uses personal-sidebar* chrome only (no admin-sidebar* classes)", () => {
    const src = readFileSync(resolve(reactRoot, "features/personal/PersonalSidebar.tsx"), "utf8");
    expect(src).toContain('chrome="personal"');
    expect(src).toContain("personal-sidebar");
    const classLiterals = [...src.matchAll(/["'`]([^"'`\n]+)["'`]/g)].map((m) => m[1]);
    expect(classLiterals.some((s) => /\badmin-sidebar\b/.test(s))).toBe(false);
    expect(classLiterals.some((s) => s.includes("admin-sidebar__"))).toBe(false);
    expect(classLiterals.some((s) => s.includes("admin-sidebar--"))).toBe(false);
  });

  it("personal styles entry owns personal-sidebar.css", () => {
    const index = readFileSync(resolve(personalStyles, "index.css"), "utf8");
    expect(index).toContain('personal-sidebar.css');
    expect(statSync(resolve(personalStyles, "personal-sidebar.css")).isFile()).toBe(true);
  });

  it("Business shells declare data-exits-experience=business", () => {
    const admin = readFileSync(resolve(reactRoot, "features/admin/AdminManagementShell.tsx"), "utf8");
    const ops = readFileSync(resolve(reactRoot, "features/operations/OperationsShell.tsx"), "utf8");
    expect(admin).toContain('experience="business"');
    expect(ops).toContain('experience="business"');
    expect(admin).toContain("EXITS_EXPERIENCE_ATTR");
    expect(ops).toContain("EXITS_EXPERIENCE_ATTR");
  });

  it("forbids Personal feature modules from importing Business style files", () => {
    const personalFeatureRoot = resolve(reactRoot, "features/personal");
    const offenders: string[] = [];
    for (const file of walkTsFiles(personalFeatureRoot)) {
      const text = readFileSync(file, "utf8");
      if (
        text.includes("@/styles/business/") ||
        text.includes("styles/business/") ||
        text.includes("org-ehg-qa-glass.css") ||
        text.includes("org-enterprise-hybrid-glass.css")
      ) {
        offenders.push(file.replace(reactRoot, "").replace(/\\/g, "/"));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("forbids Business admin/ops/sell modules from importing Personal style files", () => {
    const roots = ["features/admin", "features/operations", "features/sell", "features/checkout"];
    const offenders: string[] = [];
    for (const rel of roots) {
      const dir = resolve(reactRoot, rel);
      try {
        statSync(dir);
      } catch {
        continue;
      }
      for (const file of walkTsFiles(dir)) {
        const text = readFileSync(file, "utf8");
        if (
          text.includes("@/styles/personal/") ||
          text.includes("styles/personal/") ||
          text.includes("personal-commerce.css") ||
          text.includes("personal-shell-premium-chrome.css")
        ) {
          offenders.push(file.replace(reactRoot, "").replace(/\\/g, "/"));
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("experience token ownership layer is present", () => {
    const tokens = readFileSync(resolve(stylesRoot, "shared/experience-tokens.css"), "utf8");
    expect(tokens).toContain('[data-exits-experience="personal"]');
    expect(tokens).toContain('[data-exits-experience="business"]');
    expect(tokens).toContain("--exits-primary: inherit");
  });
});
