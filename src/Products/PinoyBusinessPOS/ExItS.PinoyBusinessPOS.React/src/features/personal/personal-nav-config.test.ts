import { describe, expect, it } from "vitest";
import {
  flattenPersonalNavItems,
  buildPersonalSidebarGroups,
  matchPersonalNavItem,
} from "@/features/personal/personal-nav-config";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";

describe("personal-nav-config", () => {
  it("matches home exactly without catching nested personal routes", () => {
    const items = flattenPersonalNavItems(buildPersonalSidebarGroups());
    expect(matchPersonalNavItem(PERSONAL_HOME_HREF, items)).toBe("home");
    expect(matchPersonalNavItem("/personal/utang/lent", items)).toBe("utang");
    expect(matchPersonalNavItem("/personal/people", items)).toBe("people");
    expect(matchPersonalNavItem("/personal/linked-merchants", items)).toBe("stores");
  });

  it("opens connection invitations from the sidebar, not the empty Utang invite list", () => {
    const items = flattenPersonalNavItems(buildPersonalSidebarGroups());
    const invitations = items.find((item) => item.id === "invitations");
    expect(invitations?.to).toBe("/personal/invitations");
    expect(matchPersonalNavItem("/personal/invitations", items)).toBe("invitations");
    expect(matchPersonalNavItem("/personal/utang/invitations", items)).toBe("invitations");
  });

  it("places UI Standards below Orders in the sidebar primary group only", () => {
    const groups = buildPersonalSidebarGroups();
    const primary = groups.find((g) => g.id === "primary");
    expect(primary?.items.map((i) => i.id)).toEqual([
      "home",
      "utang",
      "todo",
      "orders",
      "uiStandards",
    ]);
    const uiStandards = primary?.items.find((i) => i.id === "uiStandards");
    expect(uiStandards?.to).toBe("/ui-standards/shadcn");
    expect(matchPersonalNavItem("/ui-standards/shadcn", flattenPersonalNavItems(groups))).toBe(
      "uiStandards",
    );
  });
});
