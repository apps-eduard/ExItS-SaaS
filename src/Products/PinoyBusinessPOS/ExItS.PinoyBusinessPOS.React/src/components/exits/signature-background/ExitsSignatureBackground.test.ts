import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("ExitsSignatureBackground", () => {
  it("locks upward diagonal silk geometry (not horizontal S-waves)", () => {
    const src = read("components/exits/signature-background/ExitsSignatureBackground.tsx");
    expect(src).toContain("M-50 20");
    expect(src).toContain("C90 190 285 147 340 -45");
    expect(src).toContain("exits-signature-background");
    expect(src).not.toContain("M0 36C168 12");
  });

  it("wires PersonalShell Signature Silk for Home, To-do, and Utang routes", () => {
    const shell = read("features/personal/PersonalShell.tsx");
    expect(shell).toContain("ExitsSignatureBackground");
    expect(shell).toContain("showSignatureSilk");
    expect(shell).toContain('data-signature-silk={showSignatureSilk ? "true" : undefined}');
    expect(shell).toContain('"/personal/todo"');
    expect(shell).toContain('"/personal/utang"');
    expect(shell).toContain("applyPersonalDesignSystemDocument");
  });

  it("scopes silk CSS to theme selectors and primary tokens", () => {
    const css = read("components/exits/signature-background/exits-signature-background.css");
    expect(css).toContain("--signature-primary");
    expect(css).toContain("--exs-primary");
    expect(css).toContain('.dark .exits-signature-background');
    expect(css).toContain('[data-signature-silk="true"]');
  });
});
