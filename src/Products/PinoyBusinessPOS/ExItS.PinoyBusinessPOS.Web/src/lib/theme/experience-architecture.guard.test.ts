import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const reactRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const stylesRoot = resolve(reactRoot, "styles");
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

describe("Pinoy Business POS experience architecture guards", () => {
  it("owns shared and business style folders only", () => {
    const globals = readFileSync(resolve(stylesRoot, "globals.css"), "utf8");
    expect(statSync(resolve(stylesRoot, "shared")).isDirectory()).toBe(true);
    expect(statSync(businessStyles).isDirectory()).toBe(true);
    expect(existsSync(resolve(stylesRoot, "personal"))).toBe(false);
    expect(globals).toContain('@import "./shared/index.css"');
    expect(globals).toContain('@import "./business/index.css"');
    expect(globals).not.toContain("personal/index.css");
  });

  it("Business shells declare data-exits-experience=business", () => {
    const admin = readFileSync(resolve(reactRoot, "features/admin/AdminManagementShell.tsx"), "utf8");
    const ops = readFileSync(resolve(reactRoot, "features/operations/OperationsShell.tsx"), "utf8");
    expect(admin).toContain('experience="business"');
    expect(ops).toContain('experience="business"');
    expect(admin).toContain("EXITS_EXPERIENCE_ATTR");
    expect(ops).toContain("EXITS_EXPERIENCE_ATTR");
  });

  it("no module declares the Personal experience", () => {
    const offenders = walkTsFiles(reactRoot)
      .filter((file) => /experience=["{]\s*["']?personal["']?/.test(readFileSync(file, "utf8")))
      .map((file) => file.replace(reactRoot, "").replace(/\\/g, "/"));
    expect(offenders).toEqual([]);
  });

  it("no module imports Consumer Personal style files", () => {
    const offenders: string[] = [];
    for (const file of walkTsFiles(reactRoot)) {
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
    expect(offenders).toEqual([]);
  });

  it("experience token ownership layer is Business-only", () => {
    const tokens = readFileSync(resolve(stylesRoot, "shared/experience-tokens.css"), "utf8");
    expect(tokens).toContain('[data-exits-experience="business"]');
    expect(tokens).not.toContain('[data-exits-experience="personal"]');
    expect(tokens).toContain("--exits-primary: inherit");
  });
});
