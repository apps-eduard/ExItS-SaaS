import { describe, expect, it } from "vitest";
import { EXITS_FIELD_SURFACE_CLASS } from "@/components/exits/exits-field-appearance";
import {
  EXITS_FIELD_TRIGGER_BASE_CLASS,
  exitsFieldTriggerClassName,
  normalizeExitsFieldTriggerSize,
} from "@/components/exits/exits-field-trigger";

describe("exits-field-trigger", () => {
  it("reuses the unified field surface + 40px / 14px / press tokens", () => {
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).toContain(EXITS_FIELD_SURFACE_CLASS);
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).toContain("h-10");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).toContain("px-3");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).toContain("text-sm");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).toContain("active:scale-[0.98]");
    expect(EXITS_FIELD_SURFACE_CLASS).toContain("--exs-field-surface");
    expect(EXITS_FIELD_SURFACE_CLASS).toContain("shadow-none");
  });

  it("does not bake button outline / sm height / transparent wash into the shared class", () => {
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).not.toContain("hover:bg-accent");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).not.toContain("font-medium");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).not.toContain("bg-transparent");
    expect(EXITS_FIELD_TRIGGER_BASE_CLASS).not.toContain("receive-stock-category-trigger");
  });

  it("normalizes md → default and merges className", () => {
    expect(normalizeExitsFieldTriggerSize("md")).toBe("default");
    expect(normalizeExitsFieldTriggerSize(undefined)).toBe("default");
    expect(exitsFieldTriggerClassName({ className: "w-full" })).toContain(
      "w-full",
    );
  });
});
