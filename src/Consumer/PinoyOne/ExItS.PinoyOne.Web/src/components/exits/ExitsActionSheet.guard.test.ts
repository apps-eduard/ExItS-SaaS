import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = process.cwd();
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("ExitsActionSheet foundation", () => {
  const component = read("components/exits/ExitsActionSheet.tsx");
  const people = read("features/personal/PeopleAddGlassSpeedDial.tsx");
  const studio = read("design-studio/design-studio/StudioMotionSheetSection.tsx");
  const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

  it("People Add uses ExitsActionSheet", () => {
    expect(people).toContain("ExitsActionSheet");
    expect(people).toContain("UserPlus");
    expect(people).toContain("UserRoundSearch");
    expect(people).toContain("UsersRound");
    expect(people).not.toContain("LegacyButton");
  });

  it("Design Studio mounts a live shared action sheet sample", () => {
    expect(studio).toContain("ExitsActionSheet");
    expect(studio).toContain("studio-action-sheet-open");
    expect(studio).toContain("studio-action-sheet-panel");
  });

  it("shared UI rule locks Action Sheet reuse", () => {
    expect(rule).toContain("RULE 17 — Action Sheet");
    expect(rule).toContain("ExitsActionSheet");
    expect(component).toContain("exits-action-sheet__action");
    expect(component).toContain("ChevronRight");
  });
});
