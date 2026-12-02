import { describe, expect, it } from "vitest";
import {
  SEARCH_SHEET_GLOBAL_DEFAULT_COMMAND,
  SEARCH_SHEET_GLOBAL_RADIUS_PX,
  SEARCH_SHEET_GLOBAL_SIDE_MARGIN_PX,
  SEARCH_SHEET_GLOBAL_TITLE_SIZE,
  SEARCH_SHEET_GLOBAL_TITLE_WEIGHT,
} from "@/features/ui-standards/search-sheet-global-default";

describe("search-sheet-global-default", () => {
  it("locks floating search sheet command and chrome", () => {
    expect(SEARCH_SHEET_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext search-sheet floating results global-default",
    );
    expect(SEARCH_SHEET_GLOBAL_SIDE_MARGIN_PX).toBe(12);
    expect(SEARCH_SHEET_GLOBAL_RADIUS_PX).toBe(24);
    expect(SEARCH_SHEET_GLOBAL_TITLE_SIZE).toBe("1.25rem");
    expect(SEARCH_SHEET_GLOBAL_TITLE_WEIGHT).toBe(600);
  });
});
