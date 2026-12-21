import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PERSONAL_TOP_BAR_CONTRACT } from "@/features/personal/personal-top-bar-contract";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Contact Details contextual chrome", () => {
  const page = read("features/personal/PersonDetailPage.tsx");
  const css = read("features/personal/contact-details.css");

  it("matches Utang contextual Top Bar + circular back control contract", () => {
    expect(PERSONAL_TOP_BAR_CONTRACT.contextualPageHeader.variant).toBe("compact");
    expect(PERSONAL_TOP_BAR_CONTRACT.contextualPageHeader.backTestIdPrefix).toBe(
      "page-header-back-",
    );
    expect(page).toContain('variant="compact"');
    expect(page).toContain("contextual");
    expect(page).toContain("page-header-back-person-detail");
    expect(page).toContain("usePageSmartBack");
    expect(page).toContain("person-detail-qa-options");
    expect(page).toContain("optionsSheetTitle");
    expect(page).toContain("SlidersHorizontal");
    expect(page).not.toContain("person-detail-connection-toggle");
    expect(page).not.toContain('data-testid="person-detail-edit"');
    expect(page).toContain("person-detail-options-sheet");
    expect(page).not.toContain("person-detail-contact-notes");
    expect(page).toContain("contact-details__finance-net-amount");
    expect(page).toContain("CopyableExitsIdRow");
    expect(page).toContain("copyTextToClipboard");
    const contextualCss = read("features/personal/personal-top-bar-contextual.css");
    expect(contextualCss).toContain('a[data-testid^="page-header-back"]');
  });

  it("aligns body inset with Utang chrome (12px)", () => {
    expect(css).toContain("--personal-chrome-inline: 12px");
    expect(css).toContain("var(--contact-details-inline, 12px)");
    expect(css).toContain(
      ".personal-shell .personal-shell__body:has(.contact-details-page)",
    );
  });
});