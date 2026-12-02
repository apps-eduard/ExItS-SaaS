import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PILL_STEPPER_COMPACT,
  PILL_STEPPER_FULL,
  PILL_STEPPER_GLOBAL_DEFAULT_COMMAND,
  PILL_STEPPER_SHAPE,
  PILL_STEPPER_SHARED_COMPONENT,
} from "@/features/ui-standards/pill-stepper-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("pill-stepper-global-default", () => {
  it("locks Full and Compact metrics with fixed Pill shape", () => {
    expect(PILL_STEPPER_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext pill-stepper soft-neutral full|compact global-default",
    );
    expect(PILL_STEPPER_SHARED_COMPONENT).toBe("ExitsPillStepper");
    expect(PILL_STEPPER_SHAPE).toBe("pill");
    expect(PILL_STEPPER_FULL).toMatchObject({
      trackPaddingPx: 6,
      buttonPx: 56,
      iconPx: 32,
      iconStroke: 2.5,
      valueFontPx: 36,
      valueWeight: 600,
    });
    expect(PILL_STEPPER_COMPACT).toMatchObject({
      trackPaddingPx: 4,
      buttonPx: 32,
      iconPx: 20,
      iconStroke: 2.5,
      valueFontPx: 14,
      valueWeight: 600,
    });
  });

  it("is implemented by ExitsPillStepper Soft Danger − / Solid Primary +", () => {
    const css = read("components/exits/exits-pill-stepper.css");
    const component = read("components/exits/ExitsPillStepper.tsx");
    expect(component).toContain('data-slot="exits-pill-stepper"');
    expect(css).toContain("border-radius: 9999px");
    expect(css).toContain("exits-pill-stepper__btn--minus");
    expect(css).toContain("exits-pill-stepper__btn--plus");
    expect(css).toContain("--exs-danger-soft");
    expect(css).toContain("--exs-primary-solid");
  });
});
