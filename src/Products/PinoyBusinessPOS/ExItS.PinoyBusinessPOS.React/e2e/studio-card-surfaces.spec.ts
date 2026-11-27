import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/studio-card-surfaces",
);

const SURFACE_IDS = [
  "plain",
  "soft-solid",
  "gradient",
  "chrome",
  "mesh-gradient",
  "accent-edge",
  "elevated",
] as const;

async function openCardSurfaces(page: Page) {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/ui-standards/shadcn?section=components&component=cards", {
    waitUntil: "domcontentloaded",
  });
  await expect(page.getByTestId("studio-card-surface-collection")).toBeVisible({
    timeout: 20_000,
  });
}

async function setTheme(page: Page, mode: "light" | "dark") {
  await page.evaluate((m) => {
    const root = document.documentElement;
    if (m === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-exs-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-exs-theme", "light");
    }
  }, mode);
}

test.describe("Design Studio card surface styles", () => {
  test.beforeEach(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("seven surfaces distinct in light and dark", async ({ page }) => {
    await openCardSurfaces(page);
    const collection = page.getByTestId("studio-card-surface-collection");

    for (const id of SURFACE_IDS) {
      await expect(
        collection.locator(`[data-card-surface="${id}"]`),
      ).toBeVisible();
    }

    await setTheme(page, "light");
    await collection.screenshot({
      path: path.join(shotDir, "card-surfaces-all-light.png"),
    });
    for (const id of ["gradient", "chrome", "mesh-gradient"] as const) {
      await collection.locator(`[data-card-surface="${id}"]`).screenshot({
        path: path.join(shotDir, `card-surface-${id}-light.png`),
      });
    }

    // Distinguishing paints: Gradient uses primary linear; Chrome uses slate metal; Mesh uses radials.
    const paints = await collection.evaluate((root) => {
      const read = (id: string) => {
        const el = root.querySelector(`[data-card-surface="${id}"]`) as HTMLElement | null;
        if (!el) return null;
        const s = getComputedStyle(el);
        return { backgroundImage: s.backgroundImage, boxShadow: s.boxShadow };
      };
      return {
        gradient: read("gradient"),
        chrome: read("chrome"),
        mesh: read("mesh-gradient"),
        plain: read("plain"),
        elevated: read("elevated"),
      };
    });

    expect(paints.gradient?.backgroundImage).toContain("linear-gradient");
    expect(paints.chrome?.backgroundImage).toContain("linear-gradient");
    expect(paints.mesh?.backgroundImage).toContain("radial-gradient");
    expect(paints.gradient?.backgroundImage).not.toEqual(paints.chrome?.backgroundImage);
    expect(paints.mesh?.backgroundImage).not.toEqual(paints.gradient?.backgroundImage);
    expect(paints.plain?.backgroundImage === "none" || paints.plain?.backgroundImage === "").toBe(
      true,
    );

    await setTheme(page, "dark");
    await collection.screenshot({
      path: path.join(shotDir, "card-surfaces-all-dark.png"),
    });
    for (const id of ["gradient", "chrome", "mesh-gradient"] as const) {
      await collection.locator(`[data-card-surface="${id}"]`).screenshot({
        path: path.join(shotDir, `card-surface-${id}-dark.png`),
      });
    }

    const darkChrome = await collection
      .locator(`[data-card-surface="chrome"]`)
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(darkChrome).toContain("linear-gradient");
    // Gunmetal stops include slate-500 / slate-800 family
    expect(darkChrome).toMatch(/rgb\((100|30|71),\s*(116|41|85),\s*(139|59|105)\)/i);
  });
});
