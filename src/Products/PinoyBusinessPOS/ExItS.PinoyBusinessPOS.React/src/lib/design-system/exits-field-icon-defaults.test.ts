import { describe, expect, it } from "vitest";
import {
  FIELD_ICON_DEFAULTS,
  FIELD_ICON_EXCEPTIONS,
  resolveFieldIconDefault,
} from "@/lib/design-system/exits-field-icon-defaults";

describe("exits-field-icon-defaults (LOCKED)", () => {
  it("locks functional icon placements", () => {
    expect(resolveFieldIconDefault("text")).toMatchObject({
      icon: null,
      placement: "none",
    });
    expect(resolveFieldIconDefault("email")).toMatchObject({
      icon: "Mail",
      placement: "leading",
      optional: true,
    });
    expect(resolveFieldIconDefault("search")).toMatchObject({
      icon: "Search",
      placement: "leading",
    });
    expect(resolveFieldIconDefault("password")).toMatchObject({
      icon: "Eye",
      placement: "trailing",
    });
    expect(resolveFieldIconDefault("date")).toMatchObject({
      icon: "Calendar",
      placement: "trailing",
    });
    expect(resolveFieldIconDefault("select")).toMatchObject({
      icon: "ChevronDown",
      placement: "trailing",
    });
    expect(resolveFieldIconDefault("clearable")).toMatchObject({
      icon: "X",
      placement: "trailing",
    });
    expect(resolveFieldIconDefault("currency")?.currencySymbol).toBe(true);
  });

  it("keeps approved exceptions", () => {
    expect(FIELD_ICON_EXCEPTIONS.textareaMultiline).toBe(true);
    expect(FIELD_ICON_EXCEPTIONS.embeddedDropdownSearch).toBe(true);
    expect(FIELD_ICON_DEFAULTS.length).toBeGreaterThanOrEqual(12);
  });
});
