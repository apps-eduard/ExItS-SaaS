import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "ui-standards-appearance",
);

async function openAppearance(page: Page) {
  const trigger = page.getByTestId("ui-standards-appearance-trigger");
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "UI Standards" })).toBeVisible();
}

test.describe("Global UI Standards Appearance drawer", () => {
  test.use({ baseURL: BASE });

  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  for (const width of [320, 390, 430, 768, 1280] as const) {
    test(`Design Studio trigger + drawer @ ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });

      await expect(page.getByTestId("ui-standards-appearance-trigger")).toHaveCount(1);
      await openAppearance(page);

      await page.getByRole("radio", { name: "Dark" }).click();
      await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-theme", "dark");

      await page.getByRole("radio", { name: "Violet" }).click();
      await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-primary", "violet");

      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.getByTestId("ui-standards-appearance-trigger")).toBeFocused();

      await page.screenshot({
        path: path.join(shotDir, `studio-${width}.png`),
        fullPage: false,
      });
    });
  }

  test("drawer reset and Design Studio link", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
    await openAppearance(page);
    await page.getByRole("radio", { name: "Teal" }).click();
    await page.getByTestId("ui-standards-appearance-reset").click();
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-primary", "blue");
    await expect(page.getByTestId("ui-standards-appearance-open-studio")).toBeVisible();
  });

  test("appearance CSS loads outside Design Studio shell", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/personal-concepts", { waitUntil: "networkidle" });
    await openAppearance(page);

    const segment = page.locator(".exits-appearance__segment").first();
    await expect(segment).toBeVisible();
    await expect(segment).toHaveCSS("display", "grid");

    const body = page.locator(".exits-appearance__body");
    await expect(body).toHaveCSS("display", "flex");

    const swatches = page.locator(".exits-appearance__swatches");
    await expect(swatches).toHaveCSS("display", "grid");
  });

  test("dark theme remaps drawer surface tokens", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
    await openAppearance(page);
    await page.getByRole("radio", { name: "Dark" }).click();

    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-theme", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-exs-theme", "dark");
    await expect(page.locator("html")).toHaveClass(/dark/);

    const drawer = page.locator('[data-slot="drawer-content"]');
    await expect(drawer).toHaveAttribute("data-exs-theme", "dark");

    const bg = await drawer.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Must not stay on legacy light --exits-bg (#f4f5f7)
    expect(bg).not.toBe("rgb(244, 245, 247)");
    expect(bg).not.toBe("rgb(255, 255, 255)");
    expect(bg).not.toBe("rgb(248, 250, 252)");
  });

  test("mobile drawer uses full viewport before body scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
    await openAppearance(page);

    const content = page.locator('[data-slot="drawer-content"]');
    await expect(content).toBeVisible();
    await expect(content).toHaveAttribute("data-vaul-drawer-direction", "bottom");

    const metrics = await content.evaluate((el) => {
      const body = el.querySelector(".exits-appearance__body") as HTMLElement | null;
      const style = getComputedStyle(el);
      return {
        maxHeight: style.maxHeight,
        height: el.getBoundingClientRect().height,
        viewport: window.innerHeight,
        bodyOverflowY: body ? getComputedStyle(body).overflowY : null,
        bodyScrollable: body ? body.scrollHeight > body.clientHeight + 1 : null,
      };
    });

    expect(metrics.maxHeight === "100dvh" || metrics.maxHeight.endsWith("px")).toBeTruthy();
    expect(metrics.height).toBeGreaterThan(metrics.viewport * 0.7);
    expect(metrics.height).toBeLessThanOrEqual(metrics.viewport + 1);
    expect(metrics.bodyOverflowY === "auto" || metrics.bodyOverflowY === "scroll").toBeTruthy();
    expect(metrics.bodyScrollable).toBe(true);
  });
});
