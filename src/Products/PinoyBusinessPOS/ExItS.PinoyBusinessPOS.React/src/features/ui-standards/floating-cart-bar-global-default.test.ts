import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FLOATING_CART_BAR_BOTTOM_CLEARANCE_PX,
  FLOATING_CART_BAR_CONTENT_CLEARANCE,
  FLOATING_CART_BAR_DEFAULT_EXPANDED,
  FLOATING_CART_BAR_EXPANDED_HEIGHT_PX,
  FLOATING_CART_BAR_EXPANDED_RADIUS_PX,
  FLOATING_CART_BAR_GLOBAL_DEFAULT_COMMAND,
  FLOATING_CART_BAR_SHARED_COMPONENT,
  FLOATING_CART_BAR_SHRUNK_HEIGHT_PX,
  FLOATING_CART_BAR_SHRUNK_RADIUS,
} from "@/features/ui-standards/floating-cart-bar-global-default";

const root = resolve(__dirname, "..", "..");
const read = (rel: string) => readFileSync(resolve(root, rel), "utf8");

describe("floating-cart-bar-global-default", () => {
  it("locks expand/shrink Soft · Primary Pill contract", () => {
    expect(FLOATING_CART_BAR_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext floating-cart-bar scroll-minimize soft-pill global-default",
    );
    expect(FLOATING_CART_BAR_SHARED_COMPONENT).toBe("ExitsFloatingCartBar");
    expect(FLOATING_CART_BAR_EXPANDED_HEIGHT_PX).toBe(64);
    expect(FLOATING_CART_BAR_SHRUNK_HEIGHT_PX).toBe(44);
    expect(FLOATING_CART_BAR_EXPANDED_RADIUS_PX).toBe(12);
    expect(FLOATING_CART_BAR_SHRUNK_RADIUS).toBe("999px");
    expect(FLOATING_CART_BAR_BOTTOM_CLEARANCE_PX).toBe(12);
    expect(FLOATING_CART_BAR_CONTENT_CLEARANCE).toBe("5.5rem");
    expect(FLOATING_CART_BAR_DEFAULT_EXPANDED).toBe(true);
  });

  it("reuses dock minimize + ships shared component without drag handle", () => {
    const bar = read("components/exits/ExitsFloatingCartBar.tsx");
    const css = read("components/exits/exits-floating-cart-bar.css");
    const shop = read("features/customer-ordering/MerchantShopPage.tsx");
    expect(bar).toContain("useExitsDockMinimize");
    expect(bar).toContain("exitsTween.dock");
    expect(bar).not.toContain("handle-bar");
    expect(css).not.toContain("handle-bar");
    expect(css).toContain('data-minimized="true"');
    expect(shop).toContain("ExitsFloatingCartBar");
    expect(shop).toContain("ExitsFloatingCartClearance");
    expect(shop).not.toContain("sell-cart-bar__handle");
  });
});
