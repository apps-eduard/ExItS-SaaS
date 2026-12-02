import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Personal To-do Clean List (Option B)", () => {
  const hub = read("features/personal/todo/PersonalTodoPages.tsx");
  const filters = read("features/personal/todo/PersonalTodoTasklistUi.tsx");
  const topBar = read("features/personal/PersonalTopBar.tsx");
  const shell = read("features/personal/PersonalShell.tsx");

  it("uses contextual shell Top Bar with solid circular Plus (no full-width New to-do)", () => {
    expect(hub).toContain("contextual");
    expect(hub).toContain('data-testid="todo-new-todo"');
    expect(hub).toContain('variant="solid"');
    expect(hub).toContain('tone="primary"');
    expect(hub).toContain("personal-todo-hub__add");
    expect(hub).toContain("personal-todo-hub--clean-list");
    expect(hub).not.toContain("personal-todo-tasklist-rail__new");
    expect(topBar).toContain("isContextual");
    expect(topBar).toContain("personal-top-bar--contextual");
    expect(topBar).toContain("personal-top-bar-contextual.css");
    const contextualCss = read("features/personal/personal-top-bar-contextual.css");
    expect(contextualCss).toContain('a[data-testid^="page-header-back"]');
    expect(contextualCss).not.toContain("page-header-back-todo-hub");
  });

  it("hosts Search / tools / filters in PersonalTopBarExtension", () => {
    expect(hub).toContain("PersonalTopBarExtension");
    expect(hub).toContain("personal-todo-clean-sticky__controls");
    expect(hub).toContain("personal-todo-clean-sticky__tool");
    expect(hub).toContain("ExitsExpandableSearch");
    expect(hub).toContain('collapsedWidth="100%"');
    expect(hub).toContain('data-testid="todo-search"');
    expect(hub).toContain("createdShort");
    expect(hub).not.toContain("ExitsStickyToolbar");
    expect(hub).not.toContain("ExitsOutlineInput");
    expect(hub).not.toContain("personal-todo-clean-sticky__search-field");
    const css = read("features/personal/todo/personal-todo-clean-list.css");
    expect(css).toContain("--personal-todo-chrome-inline");
    expect(css).toContain(".personal-todo-clean-sticky");
    expect(css).toContain("PersonalTopBarExtension");
    expect(css).not.toMatch(
      /\.personal-todo-clean-sticky\s*\{[^}]*position:\s*sticky/s,
    );
    expect(css).toContain("border-radius: 999px"); /* Add (circular Plus) */
    expect(css).toContain(
      "border-radius: var(--exs-radius-button, 0.75rem)",
    ); /* Ungroup / Created follow global Button shape */
    expect(css).toContain("2.5rem");
    expect(css).toContain("controls--search-open");
    expect(css).toContain(".exits-expandable-search");
    expect(css).not.toContain(".personal-todo-clean-sticky__search-field");
    expect(css).toContain(
      ".personal-shell .personal-shell__body:has(.personal-todo-hub--clean-list)",
    );
    expect(filters).toContain("CalendarDays");
    expect(filters).toContain("priorityBadgeTone");
  });

  it("keeps horizontal Animate UI filter tabs without filter More dropdown", () => {
    expect(filters).not.toContain('appearance="filled-pill"');
    expect(filters).toContain("scrollable");
    expect(filters).toContain('data-testid="personal-todo-filter-scroll"');
    expect(filters).toContain("PERSONAL_TODO_FILTER_TABS");
    expect(filters).not.toContain("todo-tab-more");
    expect(filters).not.toContain("MoreVertical");
    expect(filters).not.toContain("DropdownMenu");
    expect(filters).not.toContain("personal-todo-filter-tabs__scroll");
    const css = read("features/personal/todo/personal-todo-clean-list.css");
    expect(css).toContain("--personal-todo-chrome-inline");
    const tabs = read("components/shadcn/tabs.tsx");
    expect(tabs).toContain("scrollable = false");
    expect(tabs).toContain("exits-tabs-scroll-track");
    expect(tabs).toContain("exits-tabs-scroll-viewport");
  });

  it("reuses PersonalShell primary scroll (no nested vertical list scroller)", () => {
    const css = read("features/personal/todo/personal-todo-clean-list.css");
    expect(shell).toContain("data-primary-scroll");
    expect(shell).toContain("personal-shell__content--dock-clearance");
    expect(shell).toContain("PersonalMobileBottomNav");
    expect(shell).toContain("personal-shell-scroll-top-sentinel");
    expect(hub).toContain("PersonalTopBarExtension");
    expect(css).toContain("overflow-y: auto !important");
    const layoutCss = read("features/personal/personal-shell-layout.css");
    expect(layoutCss).toContain("--personal-mobile-dock-offset");
    expect(layoutCss).toContain("4.875rem");
    expect(layoutCss).toContain(".personal-shell__dock-clearance");
    expect(shell).toContain("PersonalShellDockClearance");
    expect(css).not.toMatch(/padding-bottom:\s*calc\(\s*var\(--personal-mobile-dock-offset/);
    expect(css).toMatch(/\.personal-todo-clean-list\s*\{[^}]*overflow:\s*visible/s);
    expect(css).not.toMatch(/\.personal-todo-clean-list\s*\{[^}]*overflow-y:\s*auto/s);
    expect(hub).not.toContain("min-h-0 min-w-0 flex-1");
  });

  it("shows Signature Silk on all Personal routes and reuses Home animated checkbox", () => {
    expect(shell).toContain("showSignatureSilk = true");
    expect(shell).toContain("ExitsSignatureBackground");
    expect(filters).toContain("ExitsAnimatedTaskCheckbox");
    expect(filters).toContain("ExitsAnimatedTaskTitle");
  });
});
