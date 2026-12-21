import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Utang Reminders sheet modernization", () => {
  const sheet = read("features/personal/utang/PersonalUtangRemindersSheet.tsx");
  const pages = read("features/personal/utang/PersonalUtangPages.tsx");
  const css = read("features/personal/utang/personal-utang-reminders-sheet.css");
  const social = read("features/personal/social/PersonalSocialPages.tsx");

  it("uses FormSheet + shared date/time pickers (no Soft Glass ribbon modal)", () => {
    expect(sheet).toContain("ExitsFormSheet");
    expect(sheet).toContain("ExitsDatePicker");
    expect(sheet).toContain("ExitsTimePicker");
    expect(sheet).toContain("ExitsCardTitleIcon");
    expect(sheet).toContain('tone="violet"');
    expect(sheet).toContain("Notice");
    expect(sheet).toContain("BellPlus");
    expect(sheet).toContain('variant="outline"');
    expect(sheet).toContain('tone="neutral"');
    expect(sheet).toContain('variant="solid"');
    expect(sheet).toContain('tone="primary"');
    expect(sheet).not.toContain("datetime-local");
    expect(sheet).not.toContain("ExitsModal");
    expect(sheet).not.toContain("ribbon");
    expect(pages).toContain("PersonalUtangRemindersSheet");
    expect(pages).not.toContain("utang-reminders-dialog--premium");
    expect(pages).not.toContain("RelationshipInviteReminderPanel");
    expect(social).not.toContain("datetime-local");
    expect(css).toContain("26.25rem");
  });
});
