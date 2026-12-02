import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const globalsPath = resolve(process.cwd(), "src/styles/globals.css");
const pagePath = resolve(process.cwd(), "src/features/personal/PersonalHomePage.tsx");
const globalsCss = readFileSync(globalsPath, "utf8");
const pageSource = readFileSync(pagePath, "utf8");

describe("Personal Home recent activity timeline", () => {
  it("renders timeline rail / node / line markup classes", () => {
    expect(pageSource).toContain('className="personal-recent-activity__list personal-recent-activity__timeline');
    expect(pageSource).toContain('className="personal-recent-activity__item"');
    expect(pageSource).toContain('className="personal-recent-activity__rail"');
    expect(pageSource).toContain('"personal-recent-activity__node"');
    expect(pageSource).toContain('className="personal-recent-activity__line"');
    expect(pageSource).toContain("personal-recent-activity__node--${tone}");
  });

  it("styles a vertical rail with soft circular nodes and tone colors", () => {
    expect(globalsCss).toMatch(
      /\.personal-recent-activity__timeline\s*\{[\s\S]*?flex-direction:\s*column/,
    );
    expect(globalsCss).toMatch(
      /\.personal-recent-activity__rail\s*\{[\s\S]*?flex-direction:\s*column/,
    );
    expect(globalsCss).toMatch(
      /\.personal-recent-activity__node\s*\{[\s\S]*?border-radius:\s*999px/,
    );
    expect(globalsCss).toContain(".personal-recent-activity__line");
    expect(globalsCss).toContain(".personal-recent-activity__node--lent");
    expect(globalsCss).toContain(".personal-recent-activity__node--owe");
    expect(globalsCss).toContain(".personal-recent-activity__node--payment");
    expect(globalsCss).toContain(".personal-recent-activity__node--shared");
    expect(globalsCss).toContain(".personal-recent-activity__node--order");
    expect(globalsCss).toContain(".personal-recent-activity__node--neutral");
    // Payments must not use danger red.
    const paymentBlock = globalsCss.match(
      /\.personal-recent-activity__node--payment\s*\{[^}]+\}/,
    )?.[0];
    expect(paymentBlock).toBeTruthy();
    expect(paymentBlock).toMatch(/--exits-severity-info/);
    expect(paymentBlock).not.toMatch(/danger|#ef4444|#dc2626/i);
  });

  it("keeps timeline chrome Personal-scoped (no Org sell selectors)", () => {
    const timelineSlice = globalsCss.slice(
      globalsCss.indexOf("/* Recent activity — compact vertical timeline"),
      globalsCss.indexOf("[data-theme=\"dark\"] .personal-home-page .personal-section.personal-todo-summary"),
    );
    expect(timelineSlice.length).toBeGreaterThan(200);
    expect(timelineSlice).toMatch(/\.personal-recent-activity__/);
    expect(timelineSlice).not.toMatch(/\.sell-/);
    expect(timelineSlice).not.toMatch(/\.org-ehg-/);
  });
});
