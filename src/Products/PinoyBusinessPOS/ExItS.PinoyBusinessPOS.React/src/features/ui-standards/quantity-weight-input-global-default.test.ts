import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  QUANTITY_WEIGHT_DEFAULT_METRICS,
  QUANTITY_WEIGHT_DEFAULT_MODE,
  QUANTITY_WEIGHT_ENTER_FONT_SIZE_PX,
  QUANTITY_WEIGHT_ENTER_FONT_WEIGHT,
  QUANTITY_WEIGHT_ENTER_HEIGHT_PX,
  QUANTITY_WEIGHT_ENTER_SUFFIX_FONT_SIZE_PX,
  QUANTITY_WEIGHT_INPUT_GLOBAL_DEFAULT_COMMAND,
  QUANTITY_WEIGHT_INPUT_SHARED_COMPONENT,
  QUANTITY_WEIGHT_MODE_SEGMENT_APPEARANCE,
  QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE,
  QUANTITY_WEIGHT_PRODUCT_IMAGE_PX,
  QUANTITY_WEIGHT_PRODUCT_SHEET_COMPONENT,
  QUANTITY_WEIGHT_STEPPER_BUTTON_PX,
  QUANTITY_WEIGHT_STEPPER_ICON_PX,
  QUANTITY_WEIGHT_STEPPER_ICON_STROKE,
  QUANTITY_WEIGHT_STEPPER_QTY_STEP,
  QUANTITY_WEIGHT_STEPPER_VALUE_FONT_PX,
  QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP,
} from "@/features/ui-standards/quantity-weight-input-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("quantity-weight-input-global-default", () => {
  it("locks Enter/Stepper foundation command and shared owners", () => {
    expect(QUANTITY_WEIGHT_INPUT_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext quantity-weight-input enter-stepper global-default",
    );
    expect(QUANTITY_WEIGHT_INPUT_SHARED_COMPONENT).toBe("ExitsQuantityWeightInput");
    expect(QUANTITY_WEIGHT_PRODUCT_SHEET_COMPONENT).toBe(
      "ExitsProductSelectionSheet",
    );
    expect(QUANTITY_WEIGHT_DEFAULT_MODE).toBe("enter");
  });

  it("locks Enter field metrics (Large Currency–aligned)", () => {
    expect(QUANTITY_WEIGHT_ENTER_HEIGHT_PX).toBe(64);
    expect(QUANTITY_WEIGHT_ENTER_FONT_SIZE_PX).toBe(32);
    expect(QUANTITY_WEIGHT_ENTER_FONT_WEIGHT).toBe(600);
    expect(QUANTITY_WEIGHT_ENTER_SUFFIX_FONT_SIZE_PX).toBe(20);
    expect(QUANTITY_WEIGHT_DEFAULT_METRICS.enterHeightPx).toBe(64);
  });

  it("applies 32px/600 on the native Enter input and excludes Field Foundation 14px", () => {
    const css = read("components/exits/exits-quantity-weight-input.css");
    const foundation = read("styles/exits-2030-design-system.css");
    const component = read("components/exits/ExitsQuantityWeightInput.tsx");
    expect(component).toContain('data-slot="qw-enter-input"');
    expect(css).toContain(
      'html[data-exits-design-system="shadcn"] .exits-qw-enter [data-slot="qw-enter-input"].exits-input',
    );
    expect(css).toContain("font-size: var(--exits-qw-enter-fz, 32px)");
    expect(css).toContain("font-weight: var(--exits-qw-enter-fw, 600)");
    expect(css).toContain("font-size: var(--exits-qw-enter-suffix-fz, 20px)");
    expect(foundation).toContain(
      '[data-exits-field].exits-input:not([data-slot="large-currency-input"]):not([data-slot="qw-enter-input"])',
    );
  });

  it("locks Stepper chrome and increments", () => {
    expect(QUANTITY_WEIGHT_STEPPER_BUTTON_PX).toBe(56);
    expect(QUANTITY_WEIGHT_STEPPER_ICON_PX).toBe(32);
    expect(QUANTITY_WEIGHT_STEPPER_ICON_STROKE).toBe(2.5);
    expect(QUANTITY_WEIGHT_STEPPER_VALUE_FONT_PX).toBe(36);
    expect(QUANTITY_WEIGHT_STEPPER_QTY_STEP).toBe(1);
    expect(QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP).toBe(0.1);
  });

  it("locks mode segment Soft Neutral · Solid Primary · Pill", () => {
    expect(QUANTITY_WEIGHT_MODE_SEGMENT_APPEARANCE).toBe("solid");
    expect(QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE).toBe("pill");
    expect(QUANTITY_WEIGHT_PRODUCT_IMAGE_PX).toBe(48);
  });
});
