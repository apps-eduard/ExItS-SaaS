import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const PERSONAL_ROUTES = [
  "/personal",
  "/personal/utang",
  "/personal/people",
  "/personal/people/deleted",
  "/personal/todo",
  "/personal/orders",
  "/personal/more",
] as const;

async function softPersonalApis(page: Page) {
  await page.route("**/api/v1/personal/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/dashboard")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          displayName: "Verify User",
          summary: {},
          todo: { openCount: 0, overdueCount: 0 },
        }),
      });
      return;
    }
    if (url.includes("/me")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ displayName: "Verify User", email: "verify@example.com" }),
      });
      return;
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
  });
}

test.describe("Personal Preferences · Theme · Shell consolidation", () => {
  test("Silk + DS tokens on Personal routes; Appearance Sheet; independent shapes persist", async ({
    page,
  }) => {
    await mockPersonalSession(page);
    await softPersonalApis(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });

    await expect(page.getByTestId("personal-crystal-screen")).toHaveAttribute(
      "data-signature-silk",
      "true",
    );
    await expect(page.getByTestId("exits-signature-background")).toBeAttached();
    await expect(page.getByTestId("personal-shell-atmosphere")).toBeAttached();

    const dsHome = await page.evaluate(() => ({
      ds: document.documentElement.getAttribute("data-exits-design-system"),
      personal: document.documentElement.getAttribute("data-personal-ds"),
      theme: document.documentElement.getAttribute("data-exs-theme"),
      primary: document.documentElement.getAttribute("data-exs-primary"),
    }));
    expect(dsHome.ds).toBe("shadcn");
    expect(dsHome.personal).toBe("true");
    expect(dsHome.theme === "light" || dsHome.theme === "dark").toBeTruthy();

    const gear = page
      .getByTestId("personal-appearance-trigger")
      .or(page.getByTestId("shell-preferences-button"));
    await gear.first().click();
    await expect(page.getByTestId("appearance-preferences-sheet")).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByTestId("personal-appearance-component-shapes")).toBeVisible();
    await expect(page.getByTestId("preferences-drawer")).toHaveCount(0);

    const shapes = page.getByTestId("personal-appearance-component-shapes");
    await shapes.getByRole("radio", { name: "Pill" }).first().click();
    await shapes.getByRole("radio", { name: "Standard" }).nth(1).click();
    await shapes.getByRole("radio", { name: "Soft" }).nth(2).click();

    await page
      .getByTestId("personal-appearance-primary-colors")
      .getByRole("radio", { name: "Blue" })
      .click();

    await page.keyboard.press("Escape");
    await expect(page.getByTestId("appearance-preferences-sheet")).toBeHidden({
      timeout: 8_000,
    });

    const afterChange = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      return {
        button: cs.getPropertyValue("--exs-radius-button").trim(),
        field: cs.getPropertyValue("--exs-radius-field").trim(),
        badge: cs.getPropertyValue("--exs-radius-badge").trim(),
        primary: document.documentElement.getAttribute("data-exs-primary"),
        stored: window.localStorage.getItem("exits.pos-client.ui-preferences.v1"),
      };
    });
    expect(afterChange.button).toBe("9999px");
    expect(afterChange.field).toBe("0.375rem");
    expect(afterChange.badge).toBe("0.75rem");
    expect(afterChange.primary).toBe("blue");
    expect(afterChange.stored).toBeTruthy();
    const parsed = JSON.parse(afterChange.stored!);
    expect(parsed.buttonShape).toBe("pill");
    expect(parsed.fieldShape).toBe("standard");
    expect(parsed.badgeShape).toBe("soft");
    expect(parsed.primaryColor).toBe("blue");

    for (const route of PERSONAL_ROUTES) {
      await clientNavigate(page, route);
      await expect(page.getByTestId("personal-crystal-screen")).toHaveAttribute(
        "data-signature-silk",
        "true",
      );
      const tokens = await page.evaluate(() => {
        const cs = getComputedStyle(document.documentElement);
        return {
          button: cs.getPropertyValue("--exs-radius-button").trim(),
          field: cs.getPropertyValue("--exs-radius-field").trim(),
          badge: cs.getPropertyValue("--exs-radius-badge").trim(),
          primary: document.documentElement.getAttribute("data-exs-primary"),
          personal: document.documentElement.getAttribute("data-personal-ds"),
        };
      });
      expect(tokens.personal, route).toBe("true");
      expect(tokens.button, route).toBe("9999px");
      expect(tokens.field, route).toBe("0.375rem");
      expect(tokens.badge, route).toBe("0.75rem");
      expect(tokens.primary, route).toBe("blue");
    }

    await page.reload();
    await page.waitForURL(/\/personal/, { timeout: 15_000 });
    const afterReload = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      return {
        button: cs.getPropertyValue("--exs-radius-button").trim(),
        field: cs.getPropertyValue("--exs-radius-field").trim(),
        badge: cs.getPropertyValue("--exs-radius-badge").trim(),
        primary: document.documentElement.getAttribute("data-exs-primary"),
      };
    });
    expect(afterReload.button).toBe("9999px");
    expect(afterReload.field).toBe("0.375rem");
    expect(afterReload.badge).toBe("0.75rem");
    expect(afterReload.primary).toBe("blue");
  });
});
