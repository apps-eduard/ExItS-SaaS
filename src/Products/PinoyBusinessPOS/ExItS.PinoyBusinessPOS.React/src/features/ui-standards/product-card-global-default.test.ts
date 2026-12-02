import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PRODUCT_CARD_DEFAULT_METRICS,
  PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS,
  PRODUCT_CARD_ELEVATION,
  PRODUCT_CARD_FALLBACK_BG,
  PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND,
  PRODUCT_CARD_GRID_GAP_PX,
  PRODUCT_CARD_IMAGE_PX,
  PRODUCT_CARD_IMAGE_RADIUS_PX,
  PRODUCT_CARD_IMAGE_REM,
  PRODUCT_CARD_IMAGE_TEXT_GAP_PX,
  PRODUCT_CARD_NAME_LINE_CLAMP,
  PRODUCT_CARD_NAME_SIZE_PX,
  PRODUCT_CARD_NAME_WEIGHT,
  PRODUCT_CARD_PADDING_PX,
  PRODUCT_CARD_PRICE_COLOR,
  PRODUCT_CARD_PRICE_SIZE_PX,
  PRODUCT_CARD_PRICE_WEIGHT,
  PRODUCT_CARD_QTY_BADGE_FONT_PX,
  PRODUCT_CARD_QTY_BADGE_OFFSET_PX,
  PRODUCT_CARD_QTY_BADGE_SIZE_PX,
  PRODUCT_CARD_RADIUS_PX,
  PRODUCT_CARD_ROW_GAP_PX,
  PRODUCT_CARD_SHAPE,
  PRODUCT_CARD_SHARED_COMPONENT,
  PRODUCT_CARD_SHOP_INLINE_PAD_PX,
  PRODUCT_CARD_SUPPORT_SIZE_PX,
  PRODUCT_CARD_SURFACE,
} from "@/features/ui-standards/product-card-global-default";

const root = resolve(__dirname, "..", "..");

describe("product-card-global-default", () => {
  it("locks Fixed Soft solid product card proportions", () => {
    expect(PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext product-card soft solid global-default",
    );
    expect(PRODUCT_CARD_SHARED_COMPONENT).toBe("ExitsProductCard");
    expect(PRODUCT_CARD_SHAPE).toBe("soft");
    expect(PRODUCT_CARD_SURFACE).toBe("solid");
    expect(PRODUCT_CARD_ELEVATION).toBe("none");
    expect(PRODUCT_CARD_SHOP_INLINE_PAD_PX).toBe(12);
    expect(PRODUCT_CARD_IMAGE_PX).toBe(50);
    expect(PRODUCT_CARD_IMAGE_REM).toBe("3.15rem");
    expect(PRODUCT_CARD_IMAGE_RADIUS_PX).toBe(10);
    expect(PRODUCT_CARD_NAME_SIZE_PX).toBe(12);
    expect(PRODUCT_CARD_NAME_WEIGHT).toBe(600);
    expect(PRODUCT_CARD_NAME_LINE_CLAMP).toBe(2);
    expect(PRODUCT_CARD_PRICE_SIZE_PX).toBe(14);
    expect(PRODUCT_CARD_PRICE_WEIGHT).toBe(500);
    expect(PRODUCT_CARD_SUPPORT_SIZE_PX).toBe(10);
    expect(PRODUCT_CARD_PADDING_PX).toBe(8);
    expect(PRODUCT_CARD_RADIUS_PX).toBe(12);
    expect(PRODUCT_CARD_GRID_GAP_PX).toBe(8);
    expect(PRODUCT_CARD_IMAGE_TEXT_GAP_PX).toBe(8);
    expect(PRODUCT_CARD_ROW_GAP_PX).toBe(4);
    expect(PRODUCT_CARD_PRICE_COLOR).toContain("--exs-primary-ink");
    expect(PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS).toBe(2);
    expect(PRODUCT_CARD_FALLBACK_BG).toBe("var(--exs-primary-soft)");
    expect(PRODUCT_CARD_DEFAULT_METRICS.elevation).toBe("none");
    expect(PRODUCT_CARD_QTY_BADGE_OFFSET_PX).toBe(-4);
    expect(PRODUCT_CARD_QTY_BADGE_SIZE_PX).toBe(20);
    expect(PRODUCT_CARD_QTY_BADGE_FONT_PX).toBe(11);
  });

  it("stacks price · unit · stock and keeps stock on one line", () => {
    const css = readFileSync(
      resolve(root, "components/exits/exits-product-card.css"),
      "utf8",
    );
    const card = readFileSync(
      resolve(root, "components/exits/ExitsProductCard.tsx"),
      "utf8",
    );

    expect(css).toContain('grid-template-areas:');
    expect(css).toContain('"name name"');
    expect(css).toContain('"media body"');
    expect(css).toContain("3.15rem");
    expect(css).toContain("0.625rem");
    expect(css).toMatch(/\.exits-product-card__stock\s*\{[^}]*white-space:\s*nowrap/s);
    expect(css).toContain("-webkit-line-clamp");
    expect(css).toContain("exits-product-card__qty-badge");
    expect(css).toContain("--exs-primary-soft");
    expect(card).toContain("CountBadge");
    expect(card).toContain("exits-product-card__qty-badge");
    expect(card).toContain("exits-product-card__price-row");
    expect(card).toContain("exits-product-card__hint");
    expect(card).toContain("exits-product-card__stock");
    // Price row contains only MoneyDisplay; unit is a sibling below.
    expect(card).toMatch(
      /exits-product-card__price-row">\s*<MoneyDisplay[\s\S]*?\/>\s*<\/span>\s*\{unitLabel \? \(/,
    );
  });

  it("wires shared component + shop adapter + Studio playground", () => {
    const shop = readFileSync(
      resolve(root, "features/customer-ordering/StoreProductCard.tsx"),
      "utf8",
    );
    const page = readFileSync(
      resolve(root, "features/customer-ordering/MerchantShopPage.tsx"),
      "utf8",
    );
    const studio = readFileSync(
      resolve(
        root,
        "features/shadcn-standards/design-studio/StudioProductCardPlayground.tsx",
      ),
      "utf8",
    );

    expect(shop).toContain("ExitsProductCard");
    expect(shop).toContain("useStorefrontProductImageUrl");
    expect(page).toContain("PersonalTopBarExtension");
    expect(page).toContain("ExitsExpandableSearch");
    expect(page).toContain("ExitsFilterTabs");
    expect(page).not.toContain("data-shell=\"soft-glass\"");
    expect(studio).toContain("Reset to Global Defaults");
    expect(studio).toContain("Copy Configuration");
    expect(studio).toContain("ExitsProductCard");
  });
});
