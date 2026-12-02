import { describe, expect, it } from "vitest";
import {
  FINANCIAL_AMOUNT_DISPLAY_GLOBAL_DEFAULT_COMMAND,
  FINANCIAL_AMOUNT_DISPLAY_NOWRAP,
  FINANCIAL_AMOUNT_LIST_FONT_SIZE,
  FINANCIAL_AMOUNT_LIST_FONT_WEIGHT,
} from "@/features/ui-standards/financial-amount-display-global-default";

describe("financial-amount-display-global-default", () => {
  it("locks list amount typography and nowrap policy", () => {
    expect(FINANCIAL_AMOUNT_DISPLAY_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext financial-amount-display global-default",
    );
    expect(FINANCIAL_AMOUNT_LIST_FONT_SIZE).toBe("1rem");
    expect(FINANCIAL_AMOUNT_LIST_FONT_WEIGHT).toBe(600);
    expect(FINANCIAL_AMOUNT_DISPLAY_NOWRAP).toBe(true);
  });
});