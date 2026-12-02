import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));

describe("Personal Your Businesses modernization guard", () => {
  it("uses Subscriptions-aligned premium cards + Clean List (no Soft Glass / Org EHG)", () => {
    const page = readFileSync(join(here, "PersonalBusinessesPage.tsx"), "utf8");
    expect(page).toContain('data-migrated-route="personal-businesses"');
    expect(page).toContain("contextual");
    expect(page).toContain("ExitsCardTitleIcon");
    expect(page).toContain("ExitsCleanList");
    expect(page).toContain("StatusChip");
    expect(page).toContain('from "@/components/shadcn/button"');
    expect(page).toContain("resolveProductIdentity");
    expect(page).toContain("personal-notifications-empty");
    expect(page).not.toContain("ExitsOrgEhgButton");
    expect(page).not.toContain("SoftGlass");
    expect(page).not.toContain("personal-home-step-card");
    expect(page).not.toContain('from "@/components/icons/MaterialSymbol"');
    expect(page).toContain("portfolio-open-");
    expect(page).toContain("portfolio-manage-");
    expect(page).toContain("portfolio-choose-plan-");
    expect(page).toContain("portfolio-start-");
  });
});
