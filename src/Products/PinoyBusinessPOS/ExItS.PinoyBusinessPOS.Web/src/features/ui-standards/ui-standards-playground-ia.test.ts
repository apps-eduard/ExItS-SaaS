import { describe, expect, it } from "vitest";
import {
  filterUiStandardsNav,
  parseUiStandardsExperienceParam,
  parseUiStandardsWorkspaceTab,
  uiStandardsDefaultCategory,
  uiStandardsNavForExperience,
} from "@/features/ui-standards/ui-standards-playground-ia";

describe("ui standards playground IA", () => {
  it("maps legacy product and glass category links onto Legacy Reference", () => {
    expect(parseUiStandardsExperienceParam(null, "organization", null)).toBe("legacy");
    expect(parseUiStandardsExperienceParam(null, "personal", "button-glass")).toBe("legacy");
    expect(parseUiStandardsExperienceParam("business", "personal", null)).toBe("business");
    expect(parseUiStandardsExperienceParam(null, "personal", "buttons")).toBe("business");
  });

  it("maps old Personal experience links onto Business", () => {
    expect(parseUiStandardsExperienceParam("personal", "personal", null)).toBe("business");
    expect(parseUiStandardsExperienceParam(null, "personal", null)).toBe("business");
  });

  it("keeps Playground as the default workspace tab", () => {
    expect(parseUiStandardsWorkspaceTab(null)).toBe("playground");
    expect(parseUiStandardsWorkspaceTab("tokens")).toBe("tokens");
  });

  it("filters sidebar entries without dropping matching nested items", () => {
    const nav = uiStandardsNavForExperience("business", "personal");
    const filtered = filterUiStandardsNav(nav, "dialog");
    expect(filtered.some((entry) => "children" in entry && entry.id === "overlays-components")).toBe(
      true,
    );
    expect(uiStandardsDefaultCategory("legacy", "personal")).toBe("button-glass");
  });
});
