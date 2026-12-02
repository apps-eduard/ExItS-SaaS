import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));

describe("Personal More page modernization guard", () => {
  it("uses Clean Lists + CardTitleIcon and contextual TopBar", () => {
    const page = readFileSync(join(here, "PersonalMorePage.tsx"), "utf8");
    expect(page).toContain('data-migrated-route="personal-more"');
    expect(page).toContain("contextual");
    expect(page).toContain("ExitsCleanList");
    expect(page).toContain("ExitsCardTitleIcon");
    expect(page).not.toContain("ActionTileGrid");
    expect(page).not.toContain("SoftGlass");
    expect(page).not.toContain("backTo=");
    expect(page).toContain("more-open-guide");
    expect(page).toContain("more-open-stores");
    expect(page).toContain("more-open-orders");
    expect(page).toContain("more-open-customer-links");
    expect(page).toContain("more-open-invitations");
    expect(page).toContain("more-open-notifications");
    expect(page).toContain("more-open-qr");
    expect(page).toContain("more-open-ownership-transfers");
    expect(page).toContain("more-open-workplaces");
    expect(page).toContain("more-open-preferences");
    expect(page).toContain("more-open-profile");
    expect(page).toContain("more-open-start-business");
    expect(page).toContain("more-switch-to-business");
  });

  it("keeps More as a BottomNav route tab and Menu as SideNav accessory", () => {
    const nav = readFileSync(
      join(here, "../home-v3/personal-home-v3-nav.ts"),
      "utf8",
    );
    const bottom = readFileSync(
      join(here, "../PersonalMobileBottomNav.tsx"),
      "utf8",
    );
    expect(nav).toContain('id: "more"');
    expect(nav).toContain('to: PERSONAL_MORE_PATH');
    expect(nav).toContain("MoreHorizontal");
    expect(nav).toContain('id: "sidenav"');
    expect(nav).toContain("Menu");
    expect(bottom).toContain("buildHomeV3SideNavTab");
    expect(bottom).toContain("buildHomeV3PrimaryNavItems");
    expect(bottom).not.toContain("buildHomeV3MoreTab()");
  });
});
