import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXITS_MOTION_MS,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("ExitsExpandableSearch foundation", () => {
  const component = read("components/exits/ExitsExpandableSearch.tsx");
  const css = read("components/exits/exits-expandable-search.css");
  const todoHub = read("features/personal/todo/PersonalTodoPages.tsx");
  const studio = read("features/shadcn-standards/design-studio/StudioInputPlaygroundPage.tsx");

  it("locks Motion shared-layout morph timings (240 expand / 200 collapse)", () => {
    expect(EXITS_MOTION_MS.expandableSearchExpand).toBe(240);
    expect(EXITS_MOTION_MS.expandableSearchCollapse).toBe(200);
    expect(exitsTween.expandableSearchExpand.duration).toBe(0.24);
    expect(exitsTween.expandableSearchCollapse.duration).toBe(0.2);
    expect(component).toContain("layoutId={`exits-expandable-search-surface-");
    expect(component).toContain("layoutId={`exits-expandable-search-icon-");
    expect(component).toContain("exitsTween.expandableSearchExpand");
    expect(component).toContain("exitsTween.expandableSearchCollapse");
    expect(component).toContain("useReducedMotion");
  });

  it("locks Unified Field Foundation chrome (40px / 14px / 18px / pill default)", () => {
    expect(css).toContain("height: 2.5rem");
    expect(css).toContain("font-size: 0.875rem");
    expect(css).toContain("1.125rem");
    expect(css).toContain('[data-shape="pill"]');
    expect(component).toContain("EXPANDABLE_SEARCH_GLOBAL_SHAPE");
    expect(component).toContain("onFocus={onTriggerFocus}");
    expect(css).not.toContain("backdrop-filter");
    expect(css).not.toContain("blur(");
  });

  it("is the sole To-do expandable search and Studio live sample", () => {
    expect(todoHub).toContain("ExitsExpandableSearch");
    expect(todoHub).not.toContain("personal-todo-clean-sticky__search-field");
    expect(studio).toContain("ExitsExpandableSearch");
    expect(studio).toContain("studio-expandable-search");
  });

  it("powers Utang hub expandable search", () => {
    const utangHub = read("features/personal/PersonalHubPages.tsx");
    expect(utangHub).toContain("ExitsExpandableSearch");
    expect(utangHub).toContain('data-testid="utang-hub-search"');
    expect(utangHub).toContain('shape="pill"');
    expect(utangHub).not.toContain("ExitsSearchInput");
  });
});
