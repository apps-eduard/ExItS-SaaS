import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  LARGE_CURRENCY_INPUT_AMOUNT_FONT_SIZE_PX,
  LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL,
  LARGE_CURRENCY_INPUT_FOCUS_MOTION,
  LARGE_CURRENCY_INPUT_GLOBAL_DEFAULT_COMMAND,
  LARGE_CURRENCY_INPUT_HEIGHT_PX,
  LARGE_CURRENCY_INPUT_PADDING_INLINE_PX,
  LARGE_CURRENCY_INPUT_SYMBOL_FONT_SIZE_PX,
} from "@/features/ui-standards/large-currency-input-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Large Currency Input global default", () => {
  it("locks 64px shell · 32px semibold · Signature Accent Edge", () => {
    expect(LARGE_CURRENCY_INPUT_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext large-currency-input global-default",
    );
    expect(LARGE_CURRENCY_INPUT_HEIGHT_PX).toBe(64);
    expect(LARGE_CURRENCY_INPUT_AMOUNT_FONT_SIZE_PX).toBe(32);
    expect(LARGE_CURRENCY_INPUT_SYMBOL_FONT_SIZE_PX).toBe(24);
    expect(LARGE_CURRENCY_INPUT_PADDING_INLINE_PX).toBe(16);
    expect(LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL).toBe("₱");
    expect(LARGE_CURRENCY_INPUT_FOCUS_MOTION).toBe("signature-accent-edge");
  });

  it("is implemented by ExitsLargeCurrencyInput", () => {
    const component = read("components/exits/ExitsLargeCurrencyInput.tsx");
    const css = read("components/exits/exits-large-currency-field.css");
    expect(component).toContain("LARGE_CURRENCY_INPUT_DEFAULT_SYMBOL");
    expect(component).toContain("exits-input-shell");
    expect(component).toContain("LARGE_CURRENCY_INPUT_FOCUS_MOTION");
    expect(css).toContain("4rem");
    expect(css).toContain("1.5rem");
    expect(css).toContain("2rem");
    expect(component).toContain('data-slot="large-currency-input"');
    expect(css).toContain(".exits-large-currency-field__input.exits-input");
    expect(read("styles/exits-2030-design-system.css")).toContain(
      '[data-slot="large-currency-input"]',
    );
  });
});