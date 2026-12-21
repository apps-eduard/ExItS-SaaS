import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("PersonalUtangRecordSheet centralization", () => {
  it("mounts shared sheet from Contact Details and Money list pages", () => {
    const detail = read("features/personal/PersonDetailPage.tsx");
    const list = read("features/personal/utang/PersonalUtangPages.tsx");
    expect(detail).toContain("PersonalUtangRecordSheet");
    expect(detail).toContain("setRecordOpen(true)");
    expect(detail).not.toContain("/personal/utang/lent?contact=");
    expect(list).toContain("PersonalUtangRecordSheet");
    const sheet = read("features/personal/utang/PersonalUtangRecordSheet.tsx");
    expect(sheet).toContain("ExitsFormSheet");
    expect(sheet).toContain("ExitsLargeCurrencyInput");
    expect(sheet).toContain("ExitsDatePicker");
    // Nested overlay stacking is automatic via Form Sheet host — no page prop.
    expect(sheet).not.toContain("nestedInOverlay");
    expect(sheet).toContain("personal-utang-record-sheet__date-row");
    expect(sheet).toContain("personal.utang.transactionDate");
    expect(sheet).toContain('actionPlacement="below-end"');
    expect(sheet).not.toContain("personal-utang-record-sheet__amount-input");
  });
});