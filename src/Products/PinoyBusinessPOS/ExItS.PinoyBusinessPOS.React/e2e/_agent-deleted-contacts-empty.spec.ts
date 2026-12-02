import { expect, test } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.describe("Deleted contacts clean empty state", () => {
  test("renders polished EmptyState clean appearance when list is empty", async ({ page }) => {
    await mockPersonalSession(page);
    // Most-recent route wins over mockPersonalSession catch-all 404.
    await page.route("**/api/v1/personal/utang/contacts/deleted**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      });
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/people/deleted");
    await expect(page.getByTestId("deleted-contacts-page")).toBeVisible({ timeout: 15_000 });

    const empty = page.getByTestId("deleted-contacts-empty");
    await expect(empty).toBeVisible();
    await expect(empty).toHaveAttribute("data-appearance", "clean");
    await expect(empty.locator(".exits-empty-state__icon-circle")).toBeVisible();
    await expect(empty.getByText("No deleted contacts")).toBeVisible();
    await expect(
      empty.getByText("Deleted contacts will appear here and can be restored."),
    ).toBeVisible();
    await expect(empty).not.toHaveClass(/border-dashed/);
  });
});
