import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Design Studio + Personal Home concepts.
 * Expects the ExItS-Shadcn Vite server on :2030 (reuseExistingServer).
 */
const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "shadcn-premium",
);

const VIEWPORTS = [
  { name: "375", width: 375, height: 812 },
  { name: "390", width: 390, height: 844 },
  { name: "430", width: 430, height: 932 },
  { name: "768", width: 768, height: 1024 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1440", width: 1440, height: 900 },
] as const;

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((value) => {
    document.documentElement.setAttribute("data-theme", value);
  }, theme);
}

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth > doc.clientWidth + 1;
  });
  expect(overflow).toBe(false);
}

async function openStudioSection(page: Page, label: string, width: number) {
  if (width >= 1024) {
    await page.getByRole("navigation", { name: "Studio sections" }).getByRole("button", { name: label }).click();
    return;
  }
  await page.getByRole("button", { name: "Open studio menu" }).click();
  await page.getByRole("navigation", { name: "Studio drawer navigation" }).getByRole("button", { name: label }).click();
}

test.describe("ExItS Design Studio", () => {
  test.use({ baseURL: BASE });

  test("studio shell loads, dialog focus restore, axe smoke", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "ExItS Design Studio" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Studio sections" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Collapse sidebar" })).toBeVisible();

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await expect(page.getByRole("heading", { name: "Appearance" })).toBeVisible();
    await page.getByRole("radio", { name: "Light" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { name: "Appearance" })).toBeHidden();

    const overviewAxe = await new AxeBuilder({ page }).analyze();
    const overviewSerious = overviewAxe.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(overviewSerious, JSON.stringify(overviewSerious, null, 2)).toEqual([]);

    await page.getByRole("navigation", { name: "Studio sections" }).getByRole("button", { name: "Components" }).click();
    await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();

    await page.getByRole("button", { name: "Dialog" }).click();
    await expect(page.getByRole("heading", { name: "Studio dialog" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Dialog" })).toBeFocused();

    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });

  test("desktop sidebar collapse and appearance drawer controls", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });

    const frame = page.locator(".exits-design-studio__frame");
    await expect(frame).toHaveAttribute("data-collapsed", "false");
    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(frame).toHaveAttribute("data-collapsed", "true");
    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(frame).toHaveAttribute("data-collapsed", "false");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await expect(page.getByRole("heading", { name: "Appearance" })).toBeVisible();
    await expect(page.locator(".exits-appearance-sheet select, .exits-appearance-sheet [role='combobox']")).toHaveCount(0);

    const legacyPrimaryBeforeStudio = await page.locator("html").getAttribute("data-primary");

    await page.getByRole("radio", { name: "Dark" }).click();
    await expect.poll(async () => page.locator("html").getAttribute("data-exs-theme")).toBe("dark");
    await expect
      .poll(async () => page.locator(".exits-design-studio").getAttribute("data-exs-theme"))
      .toBe("dark");

    await page.getByRole("radio", { name: "Violet" }).click();
    await expect.poll(async () => page.locator("html").getAttribute("data-exs-primary")).toBe("violet");
    // Studio must not overwrite legacy Preferences primary attrs.
    await expect
      .poll(async () => page.locator("html").getAttribute("data-primary"))
      .toBe(legacyPrimaryBeforeStudio);

    await page.getByRole("radio", { name: "Large" }).click();
    await page.getByRole("radio", { name: "Spacious" }).click();
    await page.getByRole("switch", { name: "Reduce motion preview" }).click();
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-reduced-motion", "true");

    await expect(page.getByTestId("appearance-component-shapes")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Component Shapes" })).toBeVisible();
    await expect(page.locator(".exits-appearance-sheet [role='combobox']")).toHaveCount(0);
    await expect(page.getByLabel("Corner radius")).toHaveCount(0);

    await page.getByRole("radiogroup", { name: "Buttons" }).getByRole("radio", { name: "Pill" }).click();
    await page.getByRole("radiogroup", { name: "Inputs & Selects" }).getByRole("radio", { name: "Standard" }).click();
    await page.getByRole("radiogroup", { name: "Badges" }).getByRole("radio", { name: "Soft" }).click();
    await page.getByRole("radiogroup", { name: "Cards" }).getByRole("radio", { name: "Pill" }).click();
    await page
      .getByRole("radiogroup", { name: "Dialogs & Sheets" })
      .getByRole("radio", { name: "Standard" })
      .click();

    const studio = page.locator(".exits-design-studio");
    await expect(studio).toHaveAttribute("data-button-shape", "pill");
    await expect(studio).toHaveAttribute("data-field-shape", "standard");
    await expect(studio).toHaveAttribute("data-badge-shape", "soft");
    await expect(studio).toHaveAttribute("data-card-shape", "pill");
    await expect(studio).toHaveAttribute("data-overlay-shape", "standard");

    await page.getByRole("button", { name: "Reset defaults" }).click();
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-reduced-motion", "false");
    await expect.poll(async () => page.locator("html").getAttribute("data-exs-primary")).toBe("blue");
    await expect(studio).toHaveAttribute("data-button-shape", "soft");
    await expect(studio).toHaveAttribute("data-field-shape", "soft");
    await expect(studio).toHaveAttribute("data-badge-shape", "pill");
    await expect(studio).toHaveAttribute("data-card-shape", "soft");
    await expect(studio).toHaveAttribute("data-overlay-shape", "soft");
  });

  test("studio theme isolation does not leak to legacy data-theme/primary", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/sign-in", { waitUntil: "domcontentloaded" });
    const legacyPrimaryBefore = await page.locator("html").getAttribute("data-primary");
    const legacyThemeBefore = await page.locator("html").getAttribute("data-theme");

    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.getByRole("radio", { name: "Orange" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-exits-design-system", "shadcn");
    await expect(page.locator("html")).toHaveAttribute("data-exs-theme", "dark");
    await expect(page.locator("html")).toHaveAttribute("data-exs-primary", "orange");
    await expect(page.locator("html")).not.toHaveAttribute("data-primary", "orange");

    await page.goto("/sign-in", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-exits-design-system", "shadcn");
    await expect(page.locator("html")).not.toHaveAttribute("data-exs-theme", "dark");
    const legacyPrimaryAfter = await page.locator("html").getAttribute("data-primary");
    const legacyThemeAfter = await page.locator("html").getAttribute("data-theme");
    expect(legacyPrimaryAfter).toBe(legacyPrimaryBefore);
    expect(legacyThemeAfter).toBe(legacyThemeBefore);
  });

  test("component shapes persist and preview independently", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => localStorage.removeItem("exits.design-studio.v1"));
    await page.reload({ waitUntil: "domcontentloaded" });

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radiogroup", { name: "Buttons" }).getByRole("radio", { name: "Standard" }).click();
    await page.getByRole("radiogroup", { name: "Cards" }).getByRole("radio", { name: "Pill" }).click();

    const themeTrack = page.getByRole("radiogroup", { name: "Theme" });
    const segmentRadius = await themeTrack.evaluate((el) => getComputedStyle(el).borderRadius);
    const buttonToken = await page.locator(".exits-design-studio").evaluate((el) =>
      getComputedStyle(el).getPropertyValue("--exs-radius-button").trim(),
    );
    expect(segmentRadius).toBe("6px");
    expect(buttonToken).toBe("0.375rem");

    await page.getByRole("radiogroup", { name: "Buttons" }).getByRole("radio", { name: "Pill" }).click();
    const pillSegmentRadius = await themeTrack.evaluate((el) => getComputedStyle(el).borderRadius);
    expect(Number.parseFloat(pillSegmentRadius)).toBeGreaterThan(100);

    await page.getByRole("radiogroup", { name: "Buttons" }).getByRole("radio", { name: "Soft" }).click();
    await page.getByRole("button", { name: "Reset defaults" }).click();
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-button-shape", "soft");
    const softSegmentRadius = await themeTrack.evaluate((el) => getComputedStyle(el).borderRadius);
    expect(softSegmentRadius).toBe("12px");

    await page.getByRole("radiogroup", { name: "Buttons" }).getByRole("radio", { name: "Standard" }).click();
    await page.getByRole("radiogroup", { name: "Cards" }).getByRole("radio", { name: "Pill" }).click();
    await page.keyboard.press("Escape");

    const studio = page.locator(".exits-design-studio");
    await expect(studio).toHaveAttribute("data-button-shape", "standard");
    await expect(studio).toHaveAttribute("data-card-shape", "pill");
    await expect(studio).toHaveAttribute("data-field-shape", "soft");

    await openStudioSection(page, "Components", 1280);
    await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();
    const primaryButton = page.getByRole("button", { name: "Primary", exact: true });
    await expect(primaryButton).toBeVisible();
    await expect(page.getByText("Basic card")).toBeVisible();

    const buttonRadius = await primaryButton.evaluate((el) => getComputedStyle(el).borderRadius);
    const cardRadius = await page.locator(".studio-card").first().evaluate((el) =>
      getComputedStyle(el).borderRadius,
    );
    expect(buttonRadius).not.toEqual(cardRadius);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-button-shape", "standard");
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-card-shape", "pill");
  });

  for (const vp of VIEWPORTS) {
    test(`responsive studio @ ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "ExItS Design Studio" })).toBeVisible();

      if (vp.width < 1024) {
        await expect(page.getByRole("navigation", { name: "Studio mobile navigation" })).toBeVisible();
        await page.getByRole("button", { name: "More studio sections" }).click();
        await expect(page.getByRole("navigation", { name: "Studio drawer navigation" })).toBeVisible();
        await page.keyboard.press("Escape");
      } else {
        await expect(page.getByRole("navigation", { name: "Studio sections" })).toBeVisible();
      }

      await assertNoHorizontalOverflow(page);
    });
  }

  test("studio screenshots 390/1280 light+dark", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      for (const width of [390, 1280] as const) {
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 800,
        });
        await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
        await setTheme(page, theme);
        await expect(page.getByRole("heading", { name: "ExItS Design Studio" })).toBeVisible();
        await assertNoHorizontalOverflow(page);
        await page.screenshot({
          path: path.join(shotDir, `studio-overview-${width}-${theme}.png`),
          fullPage: true,
        });

        await openStudioSection(page, "Components", width);
        await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();
        await page.screenshot({
          path: path.join(shotDir, `studio-components-${width}-${theme}.png`),
          fullPage: true,
        });
      }
    }
  });

  test("personal concepts screenshots 390/1280 light+dark", async ({ page }) => {
    await page.goto("/ui-standards/personal-concepts", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Personal Home concepts" })).toBeVisible();
    await expect(page.getByRole("note")).toContainText("Sample concept content");

    const concepts = [
      { tab: "A · Editorial", id: "editorial" },
      { tab: "B · Fintech", id: "fintech" },
      { tab: "C · Action-first", id: "action" },
    ] as const;

    for (const theme of ["light", "dark"] as const) {
      for (const width of [390, 1280] as const) {
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 800,
        });
        await setTheme(page, theme);

        for (const concept of concepts) {
          await page.getByRole("tab", { name: concept.tab }).click();
          await expect(page.locator(`[data-concept]`).first()).toBeVisible();
          await assertNoHorizontalOverflow(page);
          const file = path.join(shotDir, `concept-${concept.id}-${width}-${theme}.png`);
          await page.screenshot({ path: file, fullPage: true });
        }
      }
    }
  });

  test("reduced-motion preview and concepts", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("switch", { name: "Reduce motion preview" }).click();
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-reduced-motion", "true");
    await page.keyboard.press("Escape");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ui-standards/personal-concepts", { waitUntil: "domcontentloaded" });
    await page.getByRole("tab", { name: "B · Fintech" }).click();
    await expect(page.locator('[data-concept="fintech"]')).toBeVisible();
    await page.getByRole("tab", { name: "C · Action-first" }).click();
    await expect(page.locator('[data-concept="action-first"]')).toBeVisible();
  });

  test("appearance drawer is bottom sheet on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
    await page.getByTestId("ui-standards-appearance-trigger").click();
    const sheet = page.locator(".exits-appearance-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet).toHaveAttribute("data-side", "bottom");
  });

  test("tables and charts sections render fixture demos", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });

    await openStudioSection(page, "Tables", 1280);
    await expect(page.getByRole("heading", { name: "Tables", exact: true })).toBeVisible();
    await expect(page.getByTestId("studio-responsive-table")).toBeVisible();
    await expect(page.getByText("DEV-FRU-APPLE").first()).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await openStudioSection(page, "Charts", 1280);
    await expect(page.getByRole("heading", { name: "Charts", exact: true })).toBeVisible();
    await expect(page.getByRole("img", { name: /Sample financial KPI trend/i })).toBeVisible();
    await expect(page.getByRole("img", { name: /Sample donut chart/i })).toBeVisible();
    await page.getByRole("button", { name: "Empty state" }).click();
    await expect(page.getByText("No sample data for this chart state.").first()).toBeVisible();
    await assertNoHorizontalOverflow(page);

    for (const width of [390, 768] as const) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1024 });
      await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
      await openStudioSection(page, "Tables", width);
      await expect(page.getByRole("heading", { name: "Tables", exact: true })).toBeVisible();
      await assertNoHorizontalOverflow(page);
      await openStudioSection(page, "Charts", width);
      await expect(page.getByRole("heading", { name: "Charts", exact: true })).toBeVisible();
      await assertNoHorizontalOverflow(page);
    }
  });

  test("unauthenticated studio shows Sign In (no fake user)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("design-studio-sign-in")).toBeVisible();
    await expect(page.getByText("Studio User")).toHaveCount(0);
    await expect(page.getByText("Mock studio identity")).toHaveCount(0);
  });

  test("sign-in and API health remain reachable on 2030", async ({ page }) => {
    await page.goto("/sign-in", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /Pinoy Business POS/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();

    const platform = await page.request.get("/platform-api/health");
    const pos = await page.request.get("/pos-api/health");
    expect(platform.ok()).toBeTruthy();
    expect(pos.ok()).toBeTruthy();
  });
});
