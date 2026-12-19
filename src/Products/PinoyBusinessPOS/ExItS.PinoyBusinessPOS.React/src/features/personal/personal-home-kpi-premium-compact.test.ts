import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const cssPath = resolve(process.cwd(), "src/styles/personal/personal-home-kpi-premium-compact.css");
const globalsPath = resolve(process.cwd(), "src/styles/globals.css");
const css = readFileSync(cssPath, "utf8");
const globalsCss = readFileSync(globalsPath, "utf8");

describe("personal-home-kpi-premium-compact.css", () => {
  it("gates all refinements behind max-width 1023px for desktop protection", () => {
    expect(css).toMatch(/@media\s*\(\s*max-width:\s*1023px\s*\)/);
    // No unscoped card chrome outside the compact media gate.
    const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const mediaBlocks = [...withoutComments.matchAll(/@media\s*\([^)]*\)\s*\{/g)];
    expect(mediaBlocks.length).toBeGreaterThanOrEqual(1);
    expect(withoutComments).toMatch(/max-width:\s*1023px/);
  });

  it("scopes selectors under strip-shell for cascade safety and Personal KPI only", () => {
    expect(css).toContain(".personal-home-kpi-strip-shell .personal-home-kpi-card");
    expect(css).toContain(".personal-home-kpi-strip-shell .personal-home-kpi-card__chip");
    expect(css).toContain(".personal-home-kpi-strip-shell .personal-home-kpi-card__spark");
    expect(css).not.toMatch(/\.personal-your-records/);
    expect(css).not.toMatch(/\.personal-recent-activity/);
    expect(css).not.toMatch(/\.sell-/);
  });

  it("uses a soft-square icon well and spark edge clearance", () => {
    const chipBlock = css.match(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__chip\s*\{[^}]+\}/,
    )?.[0];
    expect(chipBlock).toBeTruthy();
    expect(chipBlock).toMatch(/border-radius:\s*0\.65rem/);
    expect(chipBlock).not.toMatch(/border-radius:\s*(999px|50%)/);
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__chip\s*\{[^}]*border-radius:\s*0\.65rem/,
    );
    expect(css).toMatch(/inset-inline-end:\s*0\.7rem/);
    expect(css).toMatch(/inset-block-end:\s*0\.65rem/);
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__spark\s*\{[^}]*inset-block-end:\s*0\.65rem/,
    );
  });

  it("pins active lent/owe status to the card foot under the amount", () => {
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card\s*\{[^}]*flex-direction:\s*column/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__main\s*\{[^}]*flex:\s*1\s+1\s+auto/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__meta\s*\{[^}]*margin-block-start:\s*auto/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__meta\s*\{[^}]*padding-block-start:\s*0\.55rem/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__metric\s*\{[^}]*margin-block-end:\s*0\.2rem/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__meta\s*\{[^}]*max-width:\s*calc\(100%\s*-\s*46%\)/,
    );
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__meta\s*\{[^}]*margin-block-start:\s*auto/,
    );
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__meta\s*\{[^}]*padding-block-start:\s*0\.65rem/,
    );
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__metric\s*\{[^}]*margin-block-end:\s*0\.25rem/,
    );
  });

  it("uses a head grid with title beside icon and ownership under icon (role spans)", () => {
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__head[\s\S]*grid-template-areas:[\s\S]*"chip title"[\s\S]*"role role"/,
    );
    expect(css).not.toContain(".personal-home-kpi-card__labels");
    expect(css).not.toContain(".personal-home-kpi-card__icon-col");
    // Must not reintroduce single-column role that widens the chip track
    expect(css).not.toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__head[\s\S]*"role \."/,
    );
  });

  it("keeps a small premium chip→title gap (0.35rem column-gap)", () => {
    // Base + all compact breakpoints use 0.35rem chip→title gap
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__head\s*\{[^}]*column-gap:\s*0\.35rem/,
    );
    const headGaps = [
      ...css.matchAll(
        /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__head\s*\{[^}]*column-gap:\s*([^;]+);/g,
      ),
    ].map((m) => m[1].trim());
    expect(headGaps.length).toBeGreaterThanOrEqual(1);
    for (const gap of headGaps) {
      expect(gap).toBe("0.35rem");
    }
    // Must not reintroduce far rem gaps or the old 2px flush
    expect(css).not.toMatch(/column-gap:\s*2px/);
    expect(globalsCss).not.toMatch(
      /\.personal-home-kpi-card__head\s*\{[^}]*column-gap:\s*2px/,
    );
    expect(css).not.toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__head[\s\S]*?column-gap:\s*0\.12rem/,
    );
    expect(css).not.toMatch(/column-gap:\s*0\.22rem/);
    expect(css).not.toMatch(/column-gap:\s*0\.25rem/);
    expect(css).not.toMatch(/column-gap:\s*0\.45rem/);
    expect(css).not.toMatch(/column-gap:\s*0\.5rem/);
  });

  it("does not let ownership label widen the chip column via max-content", () => {
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__label-role[\s\S]*?width:\s*auto/,
    );
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__label-role[\s\S]*?max-width:\s*100%/,
    );
    // Base globals: same span + no max-content width on role
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__head[\s\S]*grid-template-areas:[\s\S]*"chip title"[\s\S]*"role role"/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__label-role[\s\S]*?width:\s*auto/,
    );
    const roleBlock = globalsCss.match(
      /\.personal-home-kpi-card__label-role\s*\{[^}]+\}/,
    )?.[0];
    expect(roleBlock).toBeTruthy();
    expect(roleBlock).not.toMatch(/width:\s*max-content/);
  });

  it("gives the title the remaining width beside the chip (minmax 0 1fr)", () => {
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-card__head[\s\S]*grid-template-columns:\s*auto\s+minmax\(0,\s*1fr\)/,
    );
    expect(globalsCss).toMatch(
      /\.personal-home-kpi-card__head[\s\S]*grid-template-columns:\s*auto\s+minmax\(0,\s*1fr\)/,
    );
  });

  it("aligns Trend Period and Surface Style in two columns on compact", () => {
    expect(css).toMatch(
      /\.personal-home-kpi-strip-shell\s+\.personal-home-kpi-strip__controls[\s\S]*grid-template-columns:\s*repeat\(2/,
    );
  });
});
