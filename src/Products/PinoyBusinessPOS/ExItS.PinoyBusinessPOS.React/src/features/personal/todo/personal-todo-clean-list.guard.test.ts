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
    expect(hub).toContain('appearance="solid"');
    expect(hub).toContain("personal-todo-hub__add");
    expect(hub).toContain("personal-todo-hub--clean-list");
    expect(hub).not.toContain("personal-todo-tasklist-rail__new");
    expect(topBar).toContain("isContextual");
    expect(topBar).toContain("personal-top-bar--contextual");
  });

  it("uses sticky pill controls without rectangular wrapper chrome", () => {
    expect(hub).toContain("personal-todo-clean-sticky__controls");
    expect(hub).toContain("personal-todo-clean-sticky__tool");
    const css = read("features/personal/todo/personal-todo-clean-list.css");
    expect(css).toContain(".personal-todo-clean-sticky");
    expect(css).toContain("background: transparent");
    expect(css).toContain("border-radius: 999px");
    expect(filters).toContain("CalendarDays");
    expect(filters).toContain("personal-todo-tasklist-row__priority--soft");
  });

  it("keeps horizontal Animate UI filter tabs without filter More dropdown", () => {
    expect(filters).toContain('appearance="filled-pill"');
    expect(filters).toContain("personal-todo-filter-tabs__scroll");
    expect(filters).toContain("scrollTo");
    expect(filters).toContain("PERSONAL_TODO_FILTER_TABS");
    expect(filters).not.toContain("todo-tab-more");
    expect(filters).not.toContain("MoreVertical");
    expect(filters).not.toContain("DropdownMenu");
    const css = read("features/personal/todo/personal-todo-clean-list.css");
    expect(css).toContain("overflow-x: auto");
    expect(css).toContain("min-width: max-content");
    expect(css).toContain("width: max-content");
  });

  it("shows Signature Silk on To-do routes and reuses Home animated checkbox", () => {
    expect(shell).toContain("showSignatureSilk");
    expect(shell).toContain('"/personal/todo"');
    expect(filters).toContain("ExitsAnimatedTaskCheckbox");
    expect(filters).toContain("ExitsAnimatedTaskTitle");
  });
});
