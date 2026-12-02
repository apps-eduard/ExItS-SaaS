import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  STICKY_TOOLBAR_GLOBAL_TRANSITION_MS,
  STICKY_TOOLBAR_GLOBAL_Z_INDEX,
} from "@/features/ui-standards/sticky-toolbar-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("ExitsStickyToolbar foundation", () => {
  const component = read("components/exits/ExitsStickyToolbar.tsx");
  const css = read("components/exits/exits-sticky-toolbar.css");
  const todoHub = read("features/personal/todo/PersonalTodoPages.tsx");
  const todoCss = read("features/personal/todo/personal-todo-clean-list.css");
  const studio = read(
    "features/shadcn-standards/design-studio/StudioInputPlaygroundPage.tsx",
  );

  it("uses IntersectionObserver on primary scroll (no scroll listener)", () => {
    expect(STICKY_TOOLBAR_GLOBAL_TRANSITION_MS).toBe(180);
    expect(STICKY_TOOLBAR_GLOBAL_Z_INDEX).toBe(20);
    expect(component).toContain("IntersectionObserver");
    expect(component).toContain("STICKY_TOOLBAR_SCROLL_ROOT_ATTR");
    expect(component).toContain("STICKY_TOOLBAR_TOPBAR_TEST_ID");
    expect(component).not.toMatch(/addEventListener\(\s*["']scroll["']/);
  });

  it("locks silk rest · solid scrolled · divider · no blur/shadow", () => {
    expect(css).toContain("background-color: transparent");
    expect(css).toContain('[data-scrolled="true"]');
    expect(css).toContain("var(--exs-background");
    expect(css).toContain("border-bottom");
    expect(css).toContain("180ms");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("backdrop-filter: none");
    expect(css).not.toContain("blur(");
    expect(css).toContain("box-shadow: none");
  });

  it("is not used by Personal To-do (Top Bar Extension hosts chrome)", () => {
    expect(todoHub).not.toContain("ExitsStickyToolbar");
    expect(todoHub).toContain("PersonalTopBarExtension");
    expect(todoHub).toContain('data-testid="personal-todo-sticky-header"');
    expect(todoCss).not.toMatch(
      /\.personal-todo-clean-sticky\s*\{[^}]*position:\s*sticky/s,
    );
    expect(studio).toContain("PersonalTopBarExtension");
    expect(studio).toContain("studio-topbar-extension");
  });
});
