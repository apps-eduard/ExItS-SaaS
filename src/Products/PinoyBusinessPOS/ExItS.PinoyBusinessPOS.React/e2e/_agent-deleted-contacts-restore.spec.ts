import { expect, test } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const CONTACT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

test.describe("Deleted contacts restore (no confirm)", () => {
  test("Restore calls API immediately · success toast · no confirm dialog", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    let restoreHits = 0;
    let deletedPayload: unknown[] = [
      {
        id: CONTACT_ID,
        displayName: "Restorable Friend",
        phone: null,
        email: null,
        status: "Active",
        isDeleted: true,
        createdAtUtc: "2026-01-01T00:00:00Z",
        deletedAtUtc: "2026-11-01T00:00:00Z",
        linkedUserIdentityId: null,
      },
    ];

    await mockPersonalSession(page);
    await page.route("**/api/v1/personal/utang/contacts/deleted**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(deletedPayload),
      });
    });
    await page.route(`**/api/v1/personal/utang/contacts/${CONTACT_ID}/restore**`, async (route) => {
      restoreHits += 1;
      deletedPayload = [];
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: CONTACT_ID,
          displayName: "Restorable Friend",
          phone: null,
          email: null,
          status: "Active",
          isDeleted: false,
          createdAtUtc: "2026-01-01T00:00:00Z",
          deletedAtUtc: null,
          linkedUserIdentityId: null,
        }),
      });
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/people/deleted");
    await expect(page.getByTestId("deleted-contacts-page")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId(`deleted-contact-${CONTACT_ID}`)).toBeVisible();

    await page.getByTestId(`deleted-contact-restore-${CONTACT_ID}`).click();

    await expect(page.getByTestId("deleted-contact-restore-confirm")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(() => restoreHits, { timeout: 5000 }).toBe(1);

    const toast = page.locator('[data-testid="exits-toast"][data-tone="success"]').first();
    await expect(toast).toBeVisible({ timeout: 5000 });
    await expect(toast).toContainText(/restored/i);
    await expect(page.getByTestId("deleted-contacts-empty")).toBeVisible({ timeout: 8000 });
  });
});
