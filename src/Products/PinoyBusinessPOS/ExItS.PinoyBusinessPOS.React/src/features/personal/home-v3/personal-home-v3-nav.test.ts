import { describe, expect, it } from "vitest";
import {
  buildPersonalSidebarGroups,
  flattenPersonalNavItems,
  PERSONAL_PRIMARY_NAV_ITEMS,
} from "@/features/personal/personal-nav-config";
import {
  buildHomeV3MoreTab,
  buildHomeV3PrimaryNavItems,
  buildHomeV3SidebarGroups,
  flattenHomeV3NavItems,
  matchHomeV3NavItem,
  PERSONAL_HOME_V3_PATH,
  productionFlattenedIds,
} from "@/features/personal/home-v3/personal-home-v3-nav";

describe("Home V3 navigation parity", () => {
  it("keeps the same primary destination count as production (4 + More)", () => {
    const primary = buildHomeV3PrimaryNavItems();
    expect(primary).toHaveLength(PERSONAL_PRIMARY_NAV_ITEMS.length);
    expect(primary.map((i) => i.id)).toEqual(PERSONAL_PRIMARY_NAV_ITEMS.map((i) => i.id));
    const more = buildHomeV3MoreTab();
    expect(more.id).toBe("more");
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

  it("matches active home on the V3 path", () => {
    const items = buildHomeV3PrimaryNavItems();
    expect(matchHomeV3NavItem(PERSONAL_HOME_V3_PATH, items)).toBe("home");
    expect(matchHomeV3NavItem("/personal/utang", items)).toBe("utang");
  });

  it("keeps commerce / social / business accordion groups", () => {
    const groups = buildHomeV3SidebarGroups();
    expect(groups.map((g) => g.id)).toEqual(["primary", "commerce", "social", "business"]);
  });
});
