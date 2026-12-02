import { describe, expect, it } from "vitest";
import {
  isPersonalFocusedShoppingPath,
  PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE,
  PERSONAL_MOBILE_DOCK_CONTENT_GAP,
  PERSONAL_MOBILE_DOCK_HEIGHT,
  PERSONAL_MOBILE_DOCK_OFFSET,
  PERSONAL_SHELL_LAYOUT_DEFAULT,
  resolvePersonalShellLayout,
} from "@/features/personal/personal-shell-layout";

describe("resolvePersonalShellLayout", () => {
  it("defaults to fixed header with visible chrome", () => {
    expect(resolvePersonalShellLayout("/personal/home")).toEqual(
      PERSONAL_SHELL_LAYOUT_DEFAULT,
    );
    expect(resolvePersonalShellLayout("/personal/utang")).toEqual(
      PERSONAL_SHELL_LAYOUT_DEFAULT,
    );
    expect(resolvePersonalShellLayout("/personal/todo")).toEqual({
      headerBehavior: "fixed",
      navigationMode: "standard",
      hideBottomNav: false,
      hideTopBar: false,
    });
  });

  it("keeps collapsing/scrolling inactive until route overrides are added", () => {
    const layout = resolvePersonalShellLayout("/personal/people");
    expect(layout.headerBehavior).toBe("fixed");
    expect(layout.hideBottomNav).toBe(false);
    expect(layout.navigationMode).toBe("standard");
  });

  it("keeps Bottom Nav on order details (standard navigation)", () => {
    const detail = resolvePersonalShellLayout(
      "/personal/orders/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    expect(detail.navigationMode).toBe("standard");
    expect(detail.hideBottomNav).toBe(false);
    expect(
      resolvePersonalShellLayout("/personal/orders").navigationMode,
    ).toBe("standard");
  });

  it("uses focused navigation on shopping catalog, cart, and checkout", () => {
    const shop = resolvePersonalShellLayout(
      "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop",
    );
    expect(shop.navigationMode).toBe("focused");
    expect(shop.hideBottomNav).toBe(true);
    expect(shop.hideTopBar).toBe(false);

    const cart = resolvePersonalShellLayout(
      "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop/cart",
    );
    expect(cart.navigationMode).toBe("focused");
    expect(cart.hideBottomNav).toBe(true);

    const checkout = resolvePersonalShellLayout(
      "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop/checkout",
    );
    expect(checkout.navigationMode).toBe("focused");
    expect(checkout.hideBottomNav).toBe(true);

    const stores = resolvePersonalShellLayout("/personal/linked-merchants");
    expect(stores.navigationMode).toBe("standard");
    expect(stores.hideBottomNav).toBe(false);
  });

  it("uses focused navigation on My QR (no BottomNav)", () => {
    const myQr = resolvePersonalShellLayout("/personal/my-qr");
    expect(myQr.navigationMode).toBe("focused");
    expect(myQr.hideBottomNav).toBe(true);
    expect(myQr.hideTopBar).toBe(false);
  });
});

describe("isPersonalFocusedShoppingPath", () => {
  it("matches shop, cart, and checkout only", () => {
    expect(
      isPersonalFocusedShoppingPath(
        "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop",
      ),
    ).toBe(true);
    expect(
      isPersonalFocusedShoppingPath(
        "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop/cart",
      ),
    ).toBe(true);
    expect(
      isPersonalFocusedShoppingPath(
        "/personal/linked-merchants/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/shop/checkout",
      ),
    ).toBe(true);
    expect(isPersonalFocusedShoppingPath("/personal/linked-merchants")).toBe(
      false,
    );
    expect(isPersonalFocusedShoppingPath("/personal/home")).toBe(false);
  });
});

describe("PERSONAL_MOBILE_DOCK clearance tokens", () => {
  it("uses max expanded dock + bottom offset + content gap (60 + 6 + 12 = 78px)", () => {
    expect(PERSONAL_MOBILE_DOCK_HEIGHT).toBe("3.75rem");
    expect(PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE).toBe("6px");
    expect(PERSONAL_MOBILE_DOCK_CONTENT_GAP).toBe("12px");
    expect(PERSONAL_MOBILE_DOCK_OFFSET).toBe("4.875rem");
  });

  it("applies clearance via real PersonalShellDockClearance element (desktop off)", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const css = readFileSync(
      resolve(__dirname, "personal-shell-layout.css"),
      "utf8",
    );
    const shell = readFileSync(resolve(__dirname, "PersonalShell.tsx"), "utf8");
    expect(css).toContain("--personal-mobile-dock-offset: 4.875rem");
    expect(css).toContain("--personal-mobile-dock-content-gap: 12px");
    expect(css).toContain(".personal-shell__dock-clearance");
    expect(css).not.toContain("personal-shell__content--dock-clearance::after");
    expect(css).toMatch(
      /@media \(min-width: 1024px\)[\s\S]*?\.personal-shell__dock-clearance[\s\S]*?display:\s*none/,
    );
    expect(shell).toContain("PersonalShellDockClearance");
    expect(shell).toContain("reserveMobileDockSpace ? <PersonalShellDockClearance");
    expect(shell).toContain("data-focused-navigation");
    expect(shell).toContain("!hideBottomNav ? (");
  });
});
