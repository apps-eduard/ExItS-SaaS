import { describe, expect, it } from "vitest";
import {
  CLEAN_LIST_GLOBAL_AVATAR_PX,
  CLEAN_LIST_GLOBAL_DEFAULT_COMMAND,
  CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION,
  CLEAN_LIST_GLOBAL_META_SIZE,
  CLEAN_LIST_GLOBAL_RESTORE_BUTTON_SIZE,
  CLEAN_LIST_GLOBAL_ROW_PAD_Y,
  CLEAN_LIST_GLOBAL_SUMMARY_COUNT_SIZE,
  CLEAN_LIST_GLOBAL_SUMMARY_ICON_FG,
  CLEAN_LIST_GLOBAL_SUMMARY_ICON_PX,
  CLEAN_LIST_GLOBAL_SUMMARY_TO_LIST_GAP,
  CLEAN_LIST_GLOBAL_TITLE_SIZE,
  CLEAN_LIST_GLOBAL_TITLE_WEIGHT,
} from "@/design-system/locks/clean-list-global-default";

describe("clean-list-global-default", () => {
  it("locks the Clean List command and default presentation", () => {
    expect(CLEAN_LIST_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext clean-list transparent dividers global-default",
    );
    expect(CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION).toBe("clean");
  });

  it("locks Compact Clean List row typography and spacing", () => {
    expect(CLEAN_LIST_GLOBAL_AVATAR_PX).toBe(44);
    expect(CLEAN_LIST_GLOBAL_ROW_PAD_Y).toBe("0.75rem");
    expect(CLEAN_LIST_GLOBAL_SUMMARY_TO_LIST_GAP).toBe("0.75rem");
    expect(CLEAN_LIST_GLOBAL_SUMMARY_ICON_PX).toBe(28);
    expect(CLEAN_LIST_GLOBAL_SUMMARY_COUNT_SIZE).toBe("1rem");
    expect(CLEAN_LIST_GLOBAL_SUMMARY_ICON_FG).toContain("exs-primary");
    expect(CLEAN_LIST_GLOBAL_TITLE_SIZE).toBe("0.875rem");
    expect(CLEAN_LIST_GLOBAL_TITLE_WEIGHT).toBe(600);
    expect(CLEAN_LIST_GLOBAL_META_SIZE).toBe("0.75rem");
    expect(CLEAN_LIST_GLOBAL_RESTORE_BUTTON_SIZE).toBe("md");
  });
});
