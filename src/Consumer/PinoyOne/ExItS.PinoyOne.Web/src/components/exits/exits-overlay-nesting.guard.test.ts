import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS } from "@/design-system/locks/picker-foundation-global-default";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Nested floating overlay compatibility", () => {
  it("elevates Select / Dropdown / Popover via shared host detection", () => {
    const nesting = read("components/exits/exits-overlay-nesting.tsx");
    const dropdown = read("components/shadcn/dropdown-menu.tsx");
    const select = read("components/shadcn/select.tsx");
    const popover = read("components/shadcn/popover.tsx");

    expect(nesting).toContain("useExitsFloatingOverlayNesting");
    expect(nesting).toContain("EXITS_NESTED_FLOATING_ATTR");
    expect(nesting).toContain('data-slot="select-content"');
    expect(PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS).toBe("!z-[85]");

    expect(dropdown).toContain("useExitsFloatingOverlayNesting");
    expect(dropdown).toContain("nesting.contentClass");
    expect(select).toContain("useExitsFloatingOverlayNesting");
    expect(select).toContain("nesting.contentClass");
    expect(popover).toContain("useExitsFloatingOverlayNesting");
    expect(popover).toContain("nesting.contentClass");
  });

  it("keeps Form Sheet / Modal as overlay hosts without page z-index overrides", () => {
    const sheet = read("components/exits/SheetDialog.tsx");
    const modal = read("components/exits/ExitsModal.tsx");
    const todoForm = read("features/personal/todo/PersonalTodoFormSheet.tsx");
    const fields = read("features/personal/todo/TodoFormFields.tsx");
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(sheet).toContain("ExitsOverlayHostProvider");
    expect(sheet).toContain("exitsChildOverlayOpen");
    expect(modal).toContain("ExitsOverlayHostProvider");
    expect(todoForm).not.toContain("nestedInOverlay");
    expect(todoForm).not.toContain("!z-[85]");
    expect(fields).toContain("ExitsSelect");
    expect(fields).not.toContain("nestedInOverlay");
    expect(rule).toContain("useExitsFloatingOverlayNesting");
    expect(rule).toContain("Select / MultiSelect / Dropdown Menu / Popover");
  });

  it("Studio Form Sheet mounts nested Select + pickers", () => {
    const studio = read(
      "design-studio/design-studio/StudioMotionSheetSection.tsx",
    );
    expect(studio).toContain("studio-nested-priority");
    expect(studio).toContain("ExitsSelect");
    expect(studio).toContain("studio-nested-date");
    expect(studio).toContain("studio-nested-datetime");
  });
});
