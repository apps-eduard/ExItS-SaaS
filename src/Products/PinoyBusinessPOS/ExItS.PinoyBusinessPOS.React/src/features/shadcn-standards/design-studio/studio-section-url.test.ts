import { describe, expect, it } from "vitest";
import {
  parseStudioComponentFromSearch,
  parseStudioPanelFromSearch,
  parseStudioSectionParam,
  resolveStudioComponentAlias,
  studioSectionHref,
  STUDIO_COMPONENT_QUERY,
  STUDIO_PANEL_QUERY,
  STUDIO_SECTION_QUERY,
} from "@/features/shadcn-standards/design-studio/studio-section-url";

describe("studio-section-url", () => {
  it("parses known sections and rejects unknown", () => {
    expect(parseStudioSectionParam("components")).toBe("components");
    expect(parseStudioSectionParam("enterprise-table")).toBe("enterprise-table");
    expect(parseStudioSectionParam("nope")).toBeNull();
    expect(parseStudioSectionParam(null)).toBeNull();
  });

  it("parses canonical component ids and aliases", () => {
    expect(STUDIO_COMPONENT_QUERY).toBe("component");
    expect(parseStudioComponentFromSearch("buttons")).toBe("buttons");
    expect(parseStudioComponentFromSearch("inputs")).toBe("inputs");
    expect(parseStudioComponentFromSearch("quantity-weight")).toBe(
      "quantity-weight",
    );
    expect(parseStudioComponentFromSearch("selects")).toBe("selects");
    expect(parseStudioComponentFromSearch("quick-actions")).toBe("quick-actions");
    expect(parseStudioComponentFromSearch("cards")).toBe("cards");
    expect(parseStudioComponentFromSearch("button-animations")).toBe("buttons");
    expect(parseStudioComponentFromSearch("input-focus-animations")).toBe(
      "inputs",
    );
    expect(parseStudioComponentFromSearch("card-animations")).toBe("cards");
    expect(parseStudioComponentFromSearch("tabs-filled-pill")).toBe("tabs");
    expect(parseStudioComponentFromSearch("nope")).toBeNull();
  });

  it("resolves alias panel hints", () => {
    expect(resolveStudioComponentAlias("button-animations")).toEqual({
      component: "buttons",
      panel: "motion",
      wasAlias: true,
      raw: "button-animations",
    });
    expect(parseStudioPanelFromSearch("motion")).toBe("motion");
    expect(STUDIO_PANEL_QUERY).toBe("panel");
  });

  it("builds deep-link hrefs", () => {
    expect(STUDIO_SECTION_QUERY).toBe("section");
    expect(studioSectionHref("overview")).toBe(
      "/ui-standards/shadcn?section=overview",
    );
    expect(studioSectionHref("components", "buttons")).toBe(
      "/ui-standards/shadcn?section=components&component=buttons",
    );
    expect(studioSectionHref("components", "inputs", "motion")).toBe(
      "/ui-standards/shadcn?section=components&component=inputs&panel=motion",
    );
  });
});
