import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("ExitsSortToggle foundation", () => {
  const component = read("components/exits/ExitsSortToggle.tsx");
  const people = read("features/personal/PeopleListSection.tsx");
  const studio = read("features/shadcn-standards/design-studio/StudioInputPlaygroundPage.tsx");
  const rule = readFileSync(
    resolve(process.cwd(), "../../../../.cursor/rules/exits-shadcn-shared-ui.mdc"),
    "utf8",
  );

  it("People directory uses ExitsSortToggle (no Name/Status/Amount dropdown)", () => {
    expect(people).toContain("ExitsSortToggle");
    expect(people).not.toContain("PeopleSortMenu");
    expect(people).not.toContain("people-sort-name");
    expect(people).not.toContain("people-sort-status");
    expect(people).not.toContain("people-sort-amount");
    expect(people).not.toContain("people.sort.amount");
    expect(people).not.toContain("ArrowUpDown");
  });

  it("Design Studio mounts the real shared Sort Toggle", () => {
    expect(studio).toContain("ExitsSortToggle");
    expect(studio).toContain('data-testid="studio-sort-toggle"');
  });

  it("shared UI rule locks Sort Toggle vs multi-criteria dropdown", () => {
    expect(rule).toContain("RULE 16 — Sort Toggle");
    expect(rule).toContain("ExitsSortToggle");
    expect(component).toContain("onDirectionChange");
  });
});
