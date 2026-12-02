import { expect, test } from "@playwright/test";

/**
 * Personal record toolbars moved to PersonalTopBarExtension (RULE 28).
 * Kept as a redirect note so old agent runs don't assert the deprecated sticky band.
 */
test.describe("Deprecated ExitsStickyToolbar · Personal", () => {
  test("Personal To-do no longer mounts ExitsStickyToolbar", async ({ page }) => {
    test.skip(true, "Superseded by e2e/_agent-topbar-extension.spec.ts");
    await page.goto("about:blank");
    expect(true).toBe(true);
  });
});
