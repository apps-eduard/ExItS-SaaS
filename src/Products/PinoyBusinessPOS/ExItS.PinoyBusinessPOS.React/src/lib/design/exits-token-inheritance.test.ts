import { describe, expect, it } from "vitest";
import {
  mapAppearanceToControlSize,
  mergeShapeStyle,
  resolveControlSize,
  resolveShapeRadius,
  shapeDataAttr,
} from "@/lib/design/exits-token-inheritance";

describe("exits-token-inheritance", () => {
  it("Auto shape resolves to null radius (inherit CSS token)", () => {
    expect(resolveShapeRadius("button", "auto")).toBeNull();
    expect(resolveShapeRadius("button", undefined)).toBeNull();
    expect(shapeDataAttr("auto")).toBe("auto");
  });

  it("Custom shape returns Standard/Soft/Pill radii", () => {
    expect(resolveShapeRadius("button", "standard")).toBe("0.375rem");
    expect(resolveShapeRadius("button", "soft")).toBe("0.75rem");
    expect(resolveShapeRadius("button", "pill")).toBe("9999px");
    expect(mergeShapeStyle("button", "pill")?.borderRadius).toBe("9999px");
  });

  it("Card/Overlay Auto inherit CSS tokens; Custom is local only", () => {
    expect(resolveShapeRadius("card", "auto")).toBeNull();
    expect(resolveShapeRadius("overlay", "auto")).toBeNull();
    expect(resolveShapeRadius("card", "pill")).toBe("1.75rem");
    expect(resolveShapeRadius("overlay", "soft")).toBe("1.25rem");
  });

  it("Hybrid: explicit size wins over density and appearance", () => {
    expect(
      resolveControlSize({
        size: "lg",
        density: "compact",
        appearance: { size: "sm", density: "spacious", buttonShape: "soft", fieldShape: "soft", badgeShape: "pill" },
      }),
    ).toBe("lg");
  });

  it("Auto size follows appearance; custom density overrides appearance", () => {
    const appearance = {
      size: "md" as const,
      density: "comfortable" as const,
      buttonShape: "soft" as const,
      fieldShape: "soft" as const,
      badgeShape: "pill" as const,
    };
    expect(resolveControlSize({ size: "auto", appearance })).toBe("default");
    expect(resolveControlSize({ size: "auto", density: "compact", appearance })).toBe("sm");
    expect(mapAppearanceToControlSize({ size: "lg", density: "compact" })).toBe("lg");
  });

  it("Returning to Auto uses appearance again", () => {
    const appearance = {
      size: "sm" as const,
      density: "comfortable" as const,
      buttonShape: "pill" as const,
      fieldShape: "soft" as const,
      badgeShape: "pill" as const,
    };
    expect(resolveControlSize({ size: "lg", appearance })).toBe("lg");
    expect(resolveControlSize({ size: "auto", appearance })).toBe("sm");
  });
});
