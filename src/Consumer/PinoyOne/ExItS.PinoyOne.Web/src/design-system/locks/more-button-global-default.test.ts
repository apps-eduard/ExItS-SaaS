import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MORE_ACTIONS_DESKTOP_MIN_PX,
  MORE_ACTIONS_SHARED_COMPONENTS,
  MORE_BUTTON_APPEARANCE,
  MORE_BUTTON_GLOBAL_DEFAULT_COMMAND,
  MORE_BUTTON_ICON_PX,
  MORE_BUTTON_ICON_STROKE,
  MORE_BUTTON_MOTION,
  MORE_BUTTON_SHAPE,
  MORE_BUTTON_SIZE_PX,
  MORE_BUTTON_SOFT_BG,
  MORE_BUTTON_TONE,
  MORE_BUTTON_TOOLTIP,
  MORE_BUTTON_TOUCH_TARGET_PX,
} from "@/design-system/locks/more-button-global-default";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("more-button-global-default", () => {
  it("locks Soft Primary Pill More recipe", () => {
    expect(MORE_BUTTON_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext more-button soft-primary pill global-default",
    );
    expect(MORE_BUTTON_APPEARANCE).toBe("soft");
    expect(MORE_BUTTON_TONE).toBe("primary");
    expect(MORE_BUTTON_SHAPE).toBe("pill");
    expect(MORE_BUTTON_SIZE_PX).toBe(32);
    expect(MORE_BUTTON_ICON_PX).toBe(18);
    expect(MORE_BUTTON_ICON_STROKE).toBe(2);
    expect(MORE_BUTTON_MOTION).toBe("press");
    expect(MORE_BUTTON_TOUCH_TARGET_PX).toBe(44);
    expect(MORE_BUTTON_TOOLTIP).toBe("More actions");
    expect(MORE_BUTTON_SOFT_BG).toContain("primary-soft");
    expect(MORE_ACTIONS_DESKTOP_MIN_PX).toBe(768);
    expect(MORE_ACTIONS_SHARED_COMPONENTS.trigger).toBe("ExitsMoreButton");
  });

  it("wires shared More trigger + responsive record actions", () => {
    const button = read("components/exits/ExitsMoreButton.tsx");
    const css = read("components/exits/exits-more-button.css");
    const responsive = read("components/exits/ExitsRecordMoreActions.tsx");
    const stores = read("features/customer-ordering/LinkedMerchantsListSection.tsx");
    const presets = read("lib/design-system/exits-button-action-presets.ts");
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(button).toContain("variant={MORE_BUTTON_APPEARANCE}");
    expect(button).toContain("tone={MORE_BUTTON_TONE}");
    expect(button).toContain("shape={MORE_BUTTON_SHAPE}");
    expect(button).toContain("MoreHorizontal");
    expect(css).toContain("44px");
    expect(responsive).toContain("ExitsActionSheet");
    expect(responsive).toContain("DropdownMenu");
    expect(stores).toContain("ExitsRecordMoreActions");
    expect(presets).toMatch(/id:\s*"more"[\s\S]*?appearance:\s*"soft"/);
    expect(presets).toMatch(/id:\s*"more"[\s\S]*?tone:\s*"primary"/);
    expect(rule).toContain("ExitsMoreButton");
    expect(rule).toContain("ext more-button soft-primary pill global-default");
  });
});
