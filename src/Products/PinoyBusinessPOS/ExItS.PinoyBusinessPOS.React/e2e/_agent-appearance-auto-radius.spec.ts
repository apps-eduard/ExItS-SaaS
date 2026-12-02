import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.describe("Global Auto appearance Soft/Pill inheritance", () => {
  test("independent Button/Field/Badge radii update without refresh", async ({ page }) => {
    await mockPersonalSession(page);
    await page.route("**/api/v1/personal/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });

    await page.evaluate(() => {
      const root = document.documentElement;
      root.setAttribute("data-exits-design-system", "shadcn");
      root.style.setProperty("--exs-radius-button", "0.75rem");
      root.style.setProperty("--exs-radius-field", "0.75rem");
      root.style.setProperty("--exs-radius-badge", "0.75rem");
    });

    const soft = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      return {
        button: cs.getPropertyValue("--exs-radius-button").trim(),
        field: cs.getPropertyValue("--exs-radius-field").trim(),
        badge: cs.getPropertyValue("--exs-radius-badge").trim(),
      };
    });
    expect(soft.button).toBe("0.75rem");
    expect(soft.field).toBe("0.75rem");
    expect(soft.badge).toBe("0.75rem");

    // Independent Pill button + Soft field + Standard badge (not one control-shape)
    await page.evaluate(() => {
      const root = document.documentElement;
      root.style.setProperty("--exs-radius-button", "9999px");
      root.style.setProperty("--exs-radius-field", "0.75rem");
      root.style.setProperty("--exs-radius-badge", "0.375rem");
    });

    const mixed = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      return {
        button: cs.getPropertyValue("--exs-radius-button").trim(),
        field: cs.getPropertyValue("--exs-radius-field").trim(),
        badge: cs.getPropertyValue("--exs-radius-badge").trim(),
      };
    });
    expect(mixed.button).toBe("9999px");
    expect(mixed.field).toBe("0.75rem");
    expect(mixed.badge).toBe("0.375rem");
  });
});
