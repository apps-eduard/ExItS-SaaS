import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AMOUNT_TRANSITION_PANEL_AMOUNT_SIZE,
  AMOUNT_TRANSITION_PANEL_AMOUNT_WEIGHT,
  AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND,
  AMOUNT_TRANSITION_PANEL_LABEL_SIZE,
  AMOUNT_TRANSITION_PANEL_RADIUS_PX,
} from "@/features/ui-standards/amount-transition-panel-global-default";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Amount transition panel global default", () => {
  it("locks compact Soft-tint recipe", () => {
    expect(AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext amount-transition-panel soft-tint compact global-default",
    );
    expect(AMOUNT_TRANSITION_PANEL_RADIUS_PX).toBe(12);
    expect(AMOUNT_TRANSITION_PANEL_LABEL_SIZE).toBe("0.75rem");
    expect(AMOUNT_TRANSITION_PANEL_AMOUNT_SIZE).toBe("1.125rem");
    expect(AMOUNT_TRANSITION_PANEL_AMOUNT_WEIGHT).toBe(600);
  });

  it("shared component + Settle sheet + Studio sample mount the panel", () => {
    expect(read("components/exits/ExitsAmountTransitionPanel.tsx")).toContain(
      "ExitsAmountTransitionPanel",
    );
    expect(read("features/personal/utang/PersonalUtangSettleSheet.tsx")).toContain(
      "ExitsAmountTransitionPanel",
    );
    expect(read("features/personal/utang/PersonalUtangSettleSheet.tsx")).toContain(
      "ExitsFormSheet",
    );
    expect(read("features/personal/utang/PersonalUtangUpdateBalanceSheet.tsx")).toContain(
      "ExitsFormSheet",
    );
    expect(
      read("features/shadcn-standards/design-studio/StudioInputPlaygroundPage.tsx"),
    ).toContain("studio-amount-transition-panel");
  });
});
