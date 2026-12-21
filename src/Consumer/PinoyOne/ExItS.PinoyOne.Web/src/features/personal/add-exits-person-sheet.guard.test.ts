import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("AddExitsPersonSheet guard", () => {
  it("uses ExitsFormSheet and segmented resolve panel", () => {
    const sheet = readFileSync(resolve(import.meta.dirname, "AddExitsPersonSheet.tsx"), "utf8");
    const panel = readFileSync(
      resolve(import.meta.dirname, "PersonalIdentityResolvePanel.tsx"),
      "utf8",
    );
    expect(sheet).toContain("ExitsFormSheet");
    expect(sheet).not.toContain("ExitsSearchSheet");
    expect(sheet).not.toContain("people-add-switch-local");
    expect(panel).toContain('entryChooser="segmented"');
  });
});