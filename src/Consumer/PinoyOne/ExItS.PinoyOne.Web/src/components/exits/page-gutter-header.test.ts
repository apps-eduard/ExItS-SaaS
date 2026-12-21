import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const globalsCss = readFileSync(resolve(__dirname, "../../styles/globals.css"), "utf8");
const pageHeaderSrc = readFileSync(resolve(__dirname, "./PageHeader.tsx"), "utf8");

describe("POS-GLOBAL-CONTENT-GUTTER-AND-PAGE-HEADER-STANDARD-18", () => {
  it("defines semantic page gutter tokens for density modes", () => {
    expect(globalsCss).toContain("--exits-page-gutter-inline: 1.25rem");
    expect(globalsCss).toMatch(/\[data-density="compact"\][\s\S]*?--exits-page-gutter-inline:\s*1rem/);
    expect(globalsCss).toMatch(/\[data-density="comfort"\][\s\S]*?--exits-page-gutter-inline:\s*1\.5rem/);
    expect(globalsCss).toContain("--exits-page-gutter-block");
    expect(globalsCss).toContain("padding-inline: var(--exits-page-gutter-inline)");
  });

  it("applies equal desktop content gutters without shell start gap (no seam)", () => {
    expect(globalsCss).toMatch(
      /\.admin-shell__content[\s\S]*?padding-inline:\s*var\(--exits-page-gutter-inline\)/,
    );
  });

  it("styles PageHeader as a calm structural surface", () => {
    expect(globalsCss).toMatch(
      /\.page-header\s*\{[\s\S]*?background:\s*transparent[\s\S]*?box-shadow:\s*none/,
    );
    expect(pageHeaderSrc).toContain('data-testid="page-header"');
    expect(pageHeaderSrc).toContain("InfoPopover");
    expect(pageHeaderSrc).toContain("actions");
    expect(pageHeaderSrc).toContain("rtl:rotate-180");
  });

  it("representative Pinoy One pages use shared PageHeader", () => {
    for (const rel of [
      "../../features/personal/DeletedContactsPage.tsx",
      "../../features/personal/ArchivedNotificationsPage.tsx",
      "../../features/subscription-checkout/SubscriptionCheckoutPage.tsx",
    ]) {
      expect(readFileSync(resolve(__dirname, rel), "utf8")).toContain("<PageHeader");
    }
  });
});
