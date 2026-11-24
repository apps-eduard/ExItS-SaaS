import { describe, expect, it } from "vitest";
import {
  parseStudioSectionParam,
  studioSectionHref,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";

describe("studio-section-url", () => {
  it("parses known sections and rejects unknown", () => {
    expect(parseStudioSectionParam("components")).toBe("components");
    expect(parseStudioSectionParam("enterprise-table")).toBe("enterprise-table");
    expect(parseStudioSectionParam("nope")).toBeNull();
    expect(parseStudioSectionParam(null)).toBeNull();
  });

  it("builds deep-link hrefs", () => {
    expect(STUDIO_SECTION_QUERY).toBe("section");
    expect(studioSectionHref("overview")).toBe(
      "/ui-standards/shadcn?section=overview",
    );
    expect(studioSectionHref("mobile")).toBe(
      "/ui-standards/shadcn?section=mobile",
    );
  });
});
