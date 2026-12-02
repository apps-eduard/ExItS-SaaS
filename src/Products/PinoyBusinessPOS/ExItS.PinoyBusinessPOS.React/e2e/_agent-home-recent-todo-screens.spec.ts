/**
 * Visual proof: Personal Home Recent Activity + Recent To-do + Stores sizing.
 * One-off agent capture — not permanent suite.
 */
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "_agent-screenshots");

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 12,
        activeRelationshipCount: 5,
        totalLentBalance: 128450.75,
        totalBorrowedBalance: 98765.5,
        pendingConfirmationCount: 1,
        sharedWithMeLentBalance: 15420.25,
        sharedWithMeBorrowedBalance: 8320,
        sharedWithMeActiveCount: 3,
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      return json(route, [
        {
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc1",
          ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          title: "Confirm store payment",
          notes: null,
          dueAtUtc: "2020-06-01T00:00:00Z",
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "High",
          status: "Open",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: "2026-11-01T00:00:00Z",
          updatedAtUtc: "2026-11-01T00:00:00Z",
          completedAtUtc: null,
          version: 1,
        },
        {
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc2",
          ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          title: "Call Ada about balance",
          notes: null,
          dueAtUtc: null,
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "Normal",
          status: "Open",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: "2026-11-10T00:00:00Z",
          updatedAtUtc: "2026-11-10T00:00:00Z",
          completedAtUtc: null,
          version: 1,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/notifications")) {
      return json(route, [
        {
          id: "11111111-1111-4111-8111-111111111111",
          title: "Connection request",
          preview: "Ben wants to connect",
          relatedType: "PersonalConnectionRequest",
          relatedId: null,
          isRead: false,
          createdAtUtc: "2026-11-18T12:00:00Z",
          readAtUtc: null,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/linked-merchants")) {
      return json(route, {
        items: [
          {
            organizationId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
            organizationName: "Corner Store",
            businessCustomerId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
            outstandingBalance: 1850.5,
            currency: "PHP",
            status: "Active",
          },
          {
            organizationId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
            organizationName: "Market Hub",
            businessCustomerId: "dddddddd-dddd-dddd-dddd-dddddddddddd",
            outstandingBalance: 420,
            currency: "PHP",
            status: "Active",
          },
        ],
        totalCount: 2,
        page: 1,
        pageSize: 50,
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function setThemePrimary(page: Page, theme: "light" | "dark", primary: string) {
  await page.evaluate(
    ({ nextTheme, nextPrimary }) => {
      document.documentElement.setAttribute("data-theme", nextTheme);
      document.documentElement.setAttribute("data-primary", nextPrimary);
      document.documentElement.setAttribute("data-accent", nextPrimary);
    },
    { nextTheme: theme, nextPrimary: primary },
  );
}

test("capture Personal Home recent activity / recent to-do screens", async ({ page }) => {
  await mockPersonalSession(page);
  await installHomeMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  await clientNavigate(page, "/personal");
  await expect(page.getByTestId("personal-home-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("personal-todo-summary-ribbon")).toHaveText("Recent to-do");

  const shots: Array<[number, number, "light" | "dark", string]> = [
    [390, 844, "light", "blue"],
    [390, 844, "dark", "violet"],
    [768, 1024, "light", "blue"],
    [768, 1024, "dark", "violet"],
    [1440, 900, "light", "green"],
    [1440, 900, "dark", "green"],
  ];

  for (const [width, height, theme, primary] of shots) {
    await page.setViewportSize({ width, height });
    await setThemePrimary(page, theme, primary);
    await expect(page.getByTestId("personal-home-page")).toBeVisible();
    await expect(page.getByTestId("personal-recent-activity")).toBeVisible();
    await expect(page.getByTestId("personal-todo-summary")).toBeVisible();
    await expect(page.getByTestId("personal-recent-todo-list")).toBeVisible();

    // Scroll target sections into view for viewport proof (primary row + Recent to-do).
    await page.getByTestId("personal-todo-summary").scrollIntoViewIfNeeded();
    await page.getByTestId("personal-stores-to-pay").scrollIntoViewIfNeeded();

    await page.screenshot({
      path: path.join(OUT_DIR, `v1-home-recent-todo-${width}-${theme}-${primary}.png`),
      fullPage: false,
    });
  }
});
