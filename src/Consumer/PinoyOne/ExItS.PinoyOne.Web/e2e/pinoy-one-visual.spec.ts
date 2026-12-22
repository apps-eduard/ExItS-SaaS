import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { installPersonalFixtures, ORG_ID } from "./support/consumer-fixtures";
import { mockPlatformSession, signInAsPersonal } from "./support/consumer-session";

/**
 * Captures Pinoy One screens with the B1 synthetic fixtures. Set B1_SCREENSHOT_DIR to compare each
 * capture with the B1 screenshot of the same viewport, theme and screen. Output stays outside Git.
 */
const evidenceDir = path.resolve(
  process.env.PINOY_ONE_EVIDENCE_DIR ?? "test-results/pinoy-one-visual",
);
const b1Dir = process.env.B1_SCREENSHOT_DIR?.trim()
  ? path.resolve(process.env.B1_SCREENSHOT_DIR)
  : null;

const VIEWPORTS = [
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "tablet-1024x768", width: 1024, height: 768 },
  { name: "desktop-1440x900", width: 1440, height: 900 },
] as const;

const SCREENS = [
  { route: "/personal/home", testId: "personal-home-v3-page", name: "home-v3" },
  { route: "/personal/utang/lent", testId: "personal-utang-lent", name: "utang-lent" },
  { route: "/personal/todo", testId: "personal-todo-hub", name: "todo" },
  { route: "/personal/people", testId: "people-list-section", name: "people" },
  {
    route: `/personal/linked-merchants/${ORG_ID}/shop`,
    testId: "merchant-shop-page",
    name: "shop",
  },
] as const;

type Comparison = {
  file: string;
  b1: boolean;
  diffRatio: number | null;
  sizeMatch: boolean | null;
};

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((mode) => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.exsTheme = mode;
    root.classList.toggle("dark", mode === "dark");
    for (const key of ["pinoy-one.ui-preferences.v1", "exits.pos-client.ui-preferences.v1"]) {
      try {
        const raw = localStorage.getItem(key);
        const prefs = raw ? JSON.parse(raw) : {};
        prefs.theme = mode;
        localStorage.setItem(key, JSON.stringify(prefs));
      } catch {
        /* storage unavailable */
      }
    }
  }, theme);
  await page.waitForTimeout(150);
}

/** Share of pixels whose largest channel difference exceeds 32. */
async function diffRatio(browser: Browser, actual: Buffer, expected: Buffer) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(
      async ({ a, b }) => {
        const load = async (b64: string) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          return img;
        };
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        if (ia.width !== ib.width || ia.height !== ib.height) {
          return { sizeMatch: false, ratio: null };
        }
        const pixels = (img: HTMLImageElement) => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };
        const pa = pixels(ia);
        const pb = pixels(ib);
        let changed = 0;
        for (let i = 0; i < pa.length; i += 4) {
          const d = Math.max(
            Math.abs(pa[i] - pb[i]),
            Math.abs(pa[i + 1] - pb[i + 1]),
            Math.abs(pa[i + 2] - pb[i + 2]),
          );
          if (d > 32) changed += 1;
        }
        return { sizeMatch: true, ratio: changed / (pa.length / 4) };
      },
      { a: actual.toString("base64"), b: expected.toString("base64") },
    );
  } finally {
    await page.close();
  }
}

test("Pinoy One visual capture at 4 viewports in light and dark", async ({ page, browser }) => {
  test.setTimeout(600_000);
  const comparisons: Comparison[] = [];

  await mockPlatformSession(page, "Personal");
  await installPersonalFixtures(page);
  await signInAsPersonal(page);

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const theme of ["light", "dark"] as const) {
      // Store the preference before navigating so every component mounts in this theme.
      await setTheme(page, theme);
      for (const screen of SCREENS) {
        await page.goto(screen.route, { waitUntil: "domcontentloaded" });
        await expect(page.getByTestId(screen.testId)).toBeVisible({ timeout: 20_000 });
        await setTheme(page, theme);

        const rel = path.join(viewport.name, theme, `${screen.name}.png`);
        const file = path.join(evidenceDir, rel);
        mkdirSync(path.dirname(file), { recursive: true });
        const actual = await page.screenshot({ path: file, fullPage: false });

        const baseline = b1Dir ? path.join(b1Dir, rel) : null;
        if (baseline && existsSync(baseline)) {
          const result = await diffRatio(browser, actual, readFileSync(baseline));
          comparisons.push({
            file: rel.replaceAll("\\", "/"),
            b1: true,
            diffRatio: result.ratio,
            sizeMatch: result.sizeMatch,
          });
        } else {
          comparisons.push({
            file: rel.replaceAll("\\", "/"),
            b1: false,
            diffRatio: null,
            sizeMatch: null,
          });
        }
      }
    }
  }

  writeFileSync(path.join(evidenceDir, "comparison.json"), JSON.stringify(comparisons, null, 2));
  expect(comparisons).toHaveLength(VIEWPORTS.length * 2 * SCREENS.length);
});
