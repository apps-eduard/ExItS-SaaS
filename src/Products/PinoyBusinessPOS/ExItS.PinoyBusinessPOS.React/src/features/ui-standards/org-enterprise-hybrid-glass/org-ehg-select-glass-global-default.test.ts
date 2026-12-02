import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ORG_EHG_SELECT_GLASS_DEFAULT_APPEARANCE,
  ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND,
  ORG_EHG_SELECT_GLASS_DEFAULT_ICON,
  ORG_EHG_SELECT_GLASS_DEFAULT_MENU_TRANSITION,
  ORG_EHG_SELECT_GLASS_DEFAULT_SHADOW,
  ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE,
  ORG_EHG_SELECT_GLASS_DEFAULT_SIZE,
  ORG_EHG_SELECT_GLASS_DEFAULT_TONE,
  ORG_EHG_SELECT_GLASS_MENU_RADIUS,
  ORG_EHG_SELECT_GLASS_OPTION_RADIUS,
  ORG_EHG_SELECT_GLASS_RADIUS,
  ORG_EHG_SELECT_GLASS_TITLE,
} from "@/features/ui-standards/org-enterprise-hybrid-glass/org-ehg-select-glass-global-default";
import { ORG_EHG_QA_GLASS_RADIUS } from "@/features/ui-standards/org-enterprise-hybrid-glass/org-ehg-qa-glass-global-default";
import { SOFT_GLASS_PRIMARY_FIELDS_OPTION_RADIUS } from "@/features/ui-standards/soft-glass-primary-fields-global-default";

const playgroundSrc = readFileSync(
  resolve(__dirname, "OrgEhgQaSelectGlassPlayground.tsx"),
  "utf8",
);
const selectCss = readFileSync(resolve(__dirname, "org-enterprise-hybrid-glass.css"), "utf8");
const productSelectSrc = readFileSync(
  resolve(__dirname, "../../../components/exits/ExitsOrgEhgSelect.tsx"),
  "utf8",
);

describe("org-ehg-select-glass-global-default", () => {
  it("locks the Select glass creation command", () => {
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND).toBe(
      "ext org-ehg select-glass qa primary stacked md icon-none shape-auto no-shadow",
    );
    expect(ORG_EHG_SELECT_GLASS_TITLE).toBe("Select glass · Primary stacked");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_TONE).toBe("primary");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_APPEARANCE).toBe("stacked");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_SIZE).toBe("md");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_ICON).toBe("icon-none");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE).toBe("auto");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_SHADOW).toBe("no-shadow");
    expect(ORG_EHG_SELECT_GLASS_DEFAULT_MENU_TRANSITION).toBe("scale");
  });

  it("locks field radius to Preferences Control Shape; menu stays Soft control", () => {
    expect(ORG_EHG_SELECT_GLASS_RADIUS).toBe("var(--exits-control-radius)");
    expect(ORG_EHG_SELECT_GLASS_MENU_RADIUS).toBe("var(--exits-radius-soft, 0.6875rem)");
    expect(ORG_EHG_SELECT_GLASS_MENU_RADIUS).toContain(ORG_EHG_QA_GLASS_RADIUS);
    expect(ORG_EHG_SELECT_GLASS_OPTION_RADIUS).toBe("3px");
    expect(ORG_EHG_SELECT_GLASS_OPTION_RADIUS).toBe(SOFT_GLASS_PRIMARY_FIELDS_OPTION_RADIUS);
  });

  it("wires Select glass playground defaults to the lock", () => {
    expect(playgroundSrc).toContain("org-ehg-select-glass-global-default");
    expect(playgroundSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_TONE");
    expect(playgroundSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_APPEARANCE");
    expect(playgroundSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_SIZE");
    expect(playgroundSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE");
    expect(playgroundSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND");
    expect(playgroundSrc).toContain('"auto"');
  });

  it("CSS field uses Preferences radius; menu uses Soft control (never pill circle)", () => {
    expect(selectCss).toMatch(
      /\.org-ehg-qa-glass\[data-card-shape="auto"\]\s*\{[^}]*--org-ehg-qa-radius:\s*var\(--exits-control-radius\)/s,
    );
    expect(selectCss).toMatch(
      /\.org-ehg-qa-select-glass\[data-shell="org-ehg"\]\s*\{[^}]*--org-ehg-qa-radius:\s*var\(--exits-control-radius\)/s,
    );
    expect(selectCss).toMatch(
      /\.org-ehg-qa-select-glass-menu\s*\{[^}]*--org-ehg-glass-menu-radius:\s*var\(--exits-radius-soft,\s*0\.6875rem\)/s,
    );
    expect(selectCss).not.toMatch(
      /\.org-ehg-qa-select-glass-menu\s*\{[^}]*--org-ehg-glass-menu-radius:\s*var\(--exits-control-radius\)/s,
    );
    expect(selectCss).toMatch(
      /\.org-ehg-qa-select-glass\[data-org-ehg="product"\]\s+\.org-ehg-qa-select-glass__field\s*\{[^}]*height:\s*var\(--exits-control-height/s,
    );
    expect(selectCss).toContain("border-radius: 3px");
  });

  it("product ExitsOrgEhgSelect adopts Preferences size + shape (no frozen rem inline)", () => {
    expect(productSelectSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_SIZE");
    expect(productSelectSrc).toContain("ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE");
    expect(productSelectSrc).toContain("org-ehg-qa-glass--size-${ORG_EHG_SELECT_GLASS_DEFAULT_SIZE}");
    expect(productSelectSrc).toContain('data-card-shape={ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE}');
    expect(productSelectSrc).not.toContain("ORG_EHG_SELECT_GLASS_RADIUS");
    expect(productSelectSrc).not.toContain("productRadiusStyle");
    expect(productSelectSrc).not.toContain("density-balance");
    expect(productSelectSrc).not.toContain('data-density="balance"');
  });
});
