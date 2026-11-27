import { describe, expect, it } from "vitest";
import {
  PERSONAL_SHELL_LAYOUT_DEFAULT,
  resolvePersonalShellLayout,
} from "@/features/personal/personal-shell-layout";

describe("resolvePersonalShellLayout", () => {
  it("defaults to fixed header with visible chrome", () => {
    expect(resolvePersonalShellLayout("/personal/home")).toEqual(
      PERSONAL_SHELL_LAYOUT_DEFAULT,
    );
    expect(resolvePersonalShellLayout("/personal/utang")).toEqual(
      PERSONAL_SHELL_LAYOUT_DEFAULT,
    );
    expect(resolvePersonalShellLayout("/personal/todo")).toEqual({
      headerBehavior: "fixed",
      hideBottomNav: false,
      hideTopBar: false,
    });
  });

  it("keeps collapsing/scrolling inactive until route overrides are added", () => {
    const layout = resolvePersonalShellLayout("/personal/people");
    expect(layout.headerBehavior).toBe("fixed");
    expect(layout.hideBottomNav).toBe(false);
  });
});
