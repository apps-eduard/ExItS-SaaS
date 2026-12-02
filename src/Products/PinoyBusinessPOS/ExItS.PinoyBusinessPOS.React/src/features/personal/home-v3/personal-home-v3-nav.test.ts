import { describe, expect, it } from "vitest";
import { Menu, MoreHorizontal } from "lucide-react";
import {
  buildPersonalSidebarGroups,
  flattenPersonalNavItems,
  PERSONAL_PRIMARY_NAV_ITEMS,
} from "@/features/personal/personal-nav-config";
import {
  buildHomeV3MoreTab,
  buildHomeV3PrimaryNavItems,
  buildHomeV3SideNavTab,
  buildHomeV3SidebarGroups,
  flattenHomeV3NavItems,
  matchHomeV3NavItem,
  PERSONAL_HOME_V3_PATH,
  PERSONAL_MORE_PATH,
  productionFlattenedIds,
} from "@/features/personal/home-v3/personal-home-v3-nav";

describe("Home V3 navigation parity", () => {
  it("uses five BottomNav destinations: primary four + More", () => {
    const primary = buildHomeV3PrimaryNavItems();
    expect(primary).toHaveLength(PERSONAL_PRIMARY_NAV_ITEMS.length + 1);
    expect(primary.map((i) => i.id)).toEqual([
      ...PERSONAL_PRIMARY_NAV_ITEMS.map((i) => i.id),
      "more",
    ]);
    const more = buildHomeV3MoreTab();
    expect(more.id).toBe("more");
    expect(more.to).toBe(PERSONAL_MORE_PATH);
    expect(more.matchPrefixes).toEqual([PERSONAL_MORE_PATH]);
    expect(more.icon).toBe(MoreHorizontal);
  });

  it("uses Menu accessory for SideNav (not the More route tab)", () => {
    const sidenav = buildHomeV3SideNavTab();
    expect(sidenav.id).toBe("sidenav");
    expect(sidenav.to).toBeUndefined();
    expect(sidenav.icon).toBe(Menu);
  });

  it("maps Home to the canonical Personal Home path", () => {
    const home = buildHomeV3PrimaryNavItems().find((i) => i.id === "home");
    expect(home?.to).toBe(PERSONAL_HOME_V3_PATH);
    expect(PERSONAL_HOME_V3_PATH).toBe("/personal/home");
    expect(home?.matchPrefixes).toEqual([PERSONAL_HOME_V3_PATH]);
    expect(home?.end).toBe(true);
  });

  it("preserves every production sidebar destination id", () => {
    const productionIds = productionFlattenedIds();
    const v3Ids = flattenHomeV3NavItems(buildHomeV3SidebarGroups()).map((i) => i.id);
    expect(v3Ids).toEqual(productionIds);
  });

  it("preserves production routes except home remap", () => {
    const production = flattenPersonalNavItems(buildPersonalSidebarGroups());
    const v3 = flattenHomeV3NavItems(buildHomeV3SidebarGroups());
    for (const item of production) {
      const mapped = v3.find((i) => i.id === item.id);
      expect(mapped, item.id).toBeDefined();
      if (item.id === "home") {
        expect(mapped!.to).toBe(PERSONAL_HOME_V3_PATH);
      } else {
        expect(mapped!.to).toBe(item.to);
      }
    }
  });

  it("matches active home and More on their routes", () => {
    const items = buildHomeV3PrimaryNavItems();
    expect(matchHomeV3NavItem(PERSONAL_HOME_V3_PATH, items)).toBe("home");
    expect(matchHomeV3NavItem("/personal/utang", items)).toBe("utang");
    expect(matchHomeV3NavItem(PERSONAL_MORE_PATH, items)).toBe("more");
    expect(matchHomeV3NavItem(`${PERSONAL_MORE_PATH}/x`, items)).toBe("more");
  });

  it("keeps commerce / social / business accordion groups", () => {
    const groups = buildHomeV3SidebarGroups();
    expect(groups.map((g) => g.id)).toEqual(["primary", "commerce", "social", "business"]);
  });
});
