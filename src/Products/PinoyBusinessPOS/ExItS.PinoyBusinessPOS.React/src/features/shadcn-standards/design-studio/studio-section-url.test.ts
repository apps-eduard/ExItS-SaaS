import { describe, expect, it } from "vitest";
import {
  parseStudioComponentFromSearch,
  parseStudioSectionParam,
  studioSectionHref,
  STUDIO_COMPONENT_QUERY,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";

describe("studio-section-url", () => {
  it("parses known sections and rejects unknown", () => {
    expect(parseStudioSectionParam("components")).toBe("components");
    expect(parseStudioSectionParam("enterprise-table")).toBe("enterprise-table");
    expect(parseStudioSectionParam("nope")).toBeNull();
    expect(parseStudioSectionParam(null)).toBeNull();
  });

  it("parses component filter ids", () => {
    expect(STUDIO_COMPONENT_QUERY).toBe("component");
    expect(parseStudioComponentFromSearch("buttons")).toBe("buttons");
    expect(parseStudioComponentFromSearch("button-animations")).toBe(
      "button-animations",
    );
    expect(parseStudioComponentFromSearch("nope")).toBeNull();
  });

  it("builds deep-link hrefs", () => {
    expect(STUDIO_SECTION_QUERY).toBe("section");
    expect(studioSectionHref("overview")).toBe(
      "/ui-standards/shadcn?section=overview",
    );
    expect(studioSectionHref("mobile")).toBe(
      "/ui-standards/shadcn?section=mobile",
    );
    expect(studioSectionHref("components", "buttons")).toBe(
      "/ui-standards/shadcn?section=components&component=buttons",
    );
  });
});
