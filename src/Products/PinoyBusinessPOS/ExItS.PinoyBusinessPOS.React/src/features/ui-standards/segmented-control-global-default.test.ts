import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  SEGMENTED_CONTROL_DEFAULT_SELECTION_MOTION,
  SEGMENTED_CONTROL_DEFAULT_SIZE,
  SEGMENTED_CONTROL_MD_HEIGHT_PX,
  SEGMENTED_CONTROL_MD_PILL_HEIGHT_PX,
  SEGMENTED_CONTROL_MD_SPACING,
  SEGMENTED_CONTROL_MD_TRACK_PADDING_PX,
  SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX,
  SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX,
  SEGMENTED_CONTROL_SEGMENT_PAD_X_PX,
  SEGMENTED_CONTROL_SM_HEIGHT_PX,
  SEGMENTED_CONTROL_SM_PILL_HEIGHT_PX,
  SEGMENTED_CONTROL_SM_SEGMENT_PAD_X,
  SEGMENTED_CONTROL_SM_SPACING,
  SEGMENTED_CONTROL_SM_TRACK_PADDING_PX,
  SEGMENTED_CONTROL_SM_TYPE_SIZE,
  SEGMENTED_CONTROL_SM_TYPE_WEIGHT,
  SEGMENTED_CONTROL_SOLID_USES_PRIMARY_SOLID,
  SEGMENTED_CONTROL_TYPE_SIZE,
  SEGMENTED_CONTROL_TYPE_WEIGHT,
} from "@/features/ui-standards/segmented-control-global-default";
import { TABS_FAMILY_SELECTION_MS } from "@/features/ui-standards/tabs-family-animation-global-default";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

describe("segmented-control solid pill MD lock", () => {
  it("locks Solid · MD · Sliding · primary-solid · 40/4/32 · 14/500 · pad 16", () => {
    expect(SEGMENTED_CONTROL_DEFAULT_APPEARANCE).toBe("solid");
    expect(SEGMENTED_CONTROL_DEFAULT_SIZE).toBe("md");
    expect(SEGMENTED_CONTROL_DEFAULT_SELECTION_MOTION).toBe("sliding");
    expect(SEGMENTED_CONTROL_SOLID_USES_PRIMARY_SOLID).toBe(true);
    expect(SEGMENTED_CONTROL_MD_HEIGHT_PX).toBe(40);
    expect(SEGMENTED_CONTROL_MD_TRACK_PADDING_PX).toBe(4);
    expect(SEGMENTED_CONTROL_MD_PILL_HEIGHT_PX).toBe(32);
    expect(SEGMENTED_CONTROL_TYPE_SIZE).toBe("0.875rem");
    expect(SEGMENTED_CONTROL_TYPE_WEIGHT).toBe(500);
    expect(SEGMENTED_CONTROL_SEGMENT_PAD_X_PX).toBe(16);
    expect(SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX).toBe(94);
    expect(SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX).toBe(116);
    expect(SEGMENTED_CONTROL_MD_SPACING.heightPx).toBe(40);
    expect(TABS_FAMILY_SELECTION_MS.sliding).toBe(220);
  });

  it("locks independent compact SM · 32/2/28 · 12/600 · pad 0.55rem", () => {
    expect(SEGMENTED_CONTROL_SM_HEIGHT_PX).toBe(32);
    expect(SEGMENTED_CONTROL_SM_TRACK_PADDING_PX).toBe(2);
    expect(SEGMENTED_CONTROL_SM_PILL_HEIGHT_PX).toBe(28);
    expect(SEGMENTED_CONTROL_SM_TYPE_SIZE).toBe("0.75rem");
    expect(SEGMENTED_CONTROL_SM_TYPE_WEIGHT).toBe(600);
    expect(SEGMENTED_CONTROL_SM_SEGMENT_PAD_X).toBe("0.55rem");
    expect(SEGMENTED_CONTROL_SM_SPACING.heightPx).toBe(32);
    expect(SEGMENTED_CONTROL_SM_HEIGHT_PX).not.toBe(SEGMENTED_CONTROL_MD_HEIGHT_PX);
  });

  it("shared CSS encodes MD 40px and independent SM 32px", () => {
    const css = readFileSync(
      join(root, "components/exits/exits-segmented-control.css"),
      "utf8",
    );
    expect(css).toContain('.exits-segmented[data-size="md"]');
    expect(css).toContain("height: 2.5rem");
    expect(css).toContain("padding: 4px");
    expect(css).toContain("padding-inline: 1rem");
    expect(css).toContain("font-size: 0.875rem");
    expect(css).toContain("background: var(--exs-primary-solid");
    expect(css).toContain('.exits-segmented[data-size="sm"]');
    expect(css).toContain("height: 2rem; /* 32px */");
    expect(css).toContain("height: 1.75rem; /* 28px pill */");
    expect(css).toContain("padding-inline: 0.55rem");
  });

  it("checkout fulfillment and period use shared Solid Pill equal-min MD", () => {
    const checkout = readFileSync(
      join(root, "features/customer-ordering/MerchantCheckoutPage.tsx"),
      "utf8",
    );
    const scheduler = readFileSync(
      join(root, "features/customer-ordering/PreferredFulfillmentScheduler.tsx"),
      "utf8",
    );
    const studio = readFileSync(
      join(root, "features/shadcn-standards/design-studio/StudioSegmentedControlPlayground.tsx"),
      "utf8",
    );
    for (const source of [checkout, scheduler]) {
      expect(source).toContain('appearance="solid"');
      expect(source).toContain('shape="pill"');
      expect(source).toContain('size="md"');
      expect(source).toContain("fitContent");
      expect(source).toContain("minSegmentWidthPx");
    }
    expect(studio).toContain("SEGMENTED_CONTROL_MD_SPACING");
    expect(studio).toContain("SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX");
  });

  it("Financial Overview uses compact SM Solid Pill (not Checkout MD)", () => {
    const carousel = readFileSync(
      join(root, "components/exits/signature-financial/ExitsSignatureFinancialCarousel.tsx"),
      "utf8",
    );
    const hostCss = readFileSync(
      join(root, "components/exits/signature-financial/exits-signature-financial-carousel.css"),
      "utf8",
    );
    expect(carousel).toContain('size="sm"');
    expect(carousel).toContain('shape="pill"');
    expect(carousel).toContain('appearance="solid"');
    expect(carousel).toContain("overflowChevrons={false}");
    expect(carousel).not.toContain('size="md"');
    expect(hostCss).toContain('[data-size="sm"]');
    expect(hostCss).toContain("var(--exs-primary, var(--exits-primary");
    expect(hostCss).not.toContain("background: var(--exs-card");
  });
});
