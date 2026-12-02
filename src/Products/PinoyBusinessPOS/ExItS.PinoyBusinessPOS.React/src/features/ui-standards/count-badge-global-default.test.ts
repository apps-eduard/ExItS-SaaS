import { createElement } from "react";
import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CountBadge } from "@/components/exits/CountChip";
import {
  COUNT_BADGE_DEFAULT_OVERFLOW_AT,
  COUNT_BADGE_DEFAULT_SIZE,
  COUNT_BADGE_DEFAULT_TONE,
  COUNT_BADGE_FONT_WEIGHT,
  COUNT_BADGE_GLOBAL_DEFAULT_COMMAND,
  COUNT_BADGE_OVERLAY_RING_PX,
  COUNT_BADGE_PASSIVE_TONE,
  COUNT_BADGE_PAINT_POLICY,
  COUNT_BADGE_SHAPE_POLICY,
  COUNT_BADGE_SIZE_TOKENS,
  COUNT_BADGE_URGENT_TONE,
  countBadgeGeometryFromDisplay,
} from "@/features/ui-standards/count-badge-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("count-badge-global-default", () => {
  it("locks circle-pill · opaque paint · standalone 22/12/600 · overflow 99", () => {
    expect(COUNT_BADGE_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext count-badge circle-pill global-default",
    );
    expect(COUNT_BADGE_DEFAULT_SIZE).toBe("standalone");
    expect(COUNT_BADGE_SIZE_TOKENS.standalone).toEqual({
      heightPx: 22,
      fontSizePx: 12,
      padInlinePx: 6,
    });
    expect(COUNT_BADGE_FONT_WEIGHT).toBe(600);
    expect(COUNT_BADGE_DEFAULT_OVERFLOW_AT).toBe(99);
    expect(COUNT_BADGE_OVERLAY_RING_PX).toBe(1.5);
    expect(COUNT_BADGE_SHAPE_POLICY).toBe("circle-pill-fixed");
    expect(COUNT_BADGE_PAINT_POLICY).toBe("opaque-solid");
    expect(COUNT_BADGE_DEFAULT_TONE).toBe("primary");
    expect(COUNT_BADGE_PASSIVE_TONE).toBe("neutral");
    expect(COUNT_BADGE_URGENT_TONE).toBe("danger");
  });

  it("maps 1 digit → circle and 2+ / 99+ → pill", () => {
    expect(countBadgeGeometryFromDisplay("1")).toBe("circle");
    expect(countBadgeGeometryFromDisplay("9")).toBe("circle");
    expect(countBadgeGeometryFromDisplay("2")).toBe("circle");
    expect(countBadgeGeometryFromDisplay("12")).toBe("pill");
    expect(countBadgeGeometryFromDisplay("99")).toBe("pill");
    expect(countBadgeGeometryFromDisplay("99+")).toBe("pill");
  });

  it("renders circle for one digit and pill for multi · hideZero · overflow", () => {
    const { rerender } = render(createElement(CountBadge, { count: 1 }));
    expect(screen.getByText("1").getAttribute("data-geometry")).toBe("circle");

    rerender(createElement(CountBadge, { count: 2 }));
    expect(screen.getByText("2").getAttribute("data-geometry")).toBe("circle");

    rerender(createElement(CountBadge, { count: 12 }));
    expect(screen.getByText("12").getAttribute("data-geometry")).toBe("pill");

    rerender(createElement(CountBadge, { count: 99 }));
    expect(screen.getByText("99").getAttribute("data-geometry")).toBe("pill");

    rerender(createElement(CountBadge, { count: 150 }));
    expect(screen.getByText("99+").getAttribute("data-geometry")).toBe("pill");

    rerender(createElement(CountBadge, { count: 0, hideZero: true }));
    expect(screen.queryByText("0")).not.toBeInTheDocument();

    rerender(createElement(CountBadge, { count: 4, urgent: true }));
    expect(screen.getByText("4").getAttribute("data-tone")).toBe("danger");
  });

  it("wires Solid Primary / Solid Danger / Soft Neutral · Studio samples 1/2/12/99/99+", () => {
    const css = read("components/exits/count-badge-foundation.css");
    const studio = read(
      "features/shadcn-standards/design-studio/StudioSections.tsx",
    );
    expect(css).toContain('data-geometry="circle"');
    expect(css).toContain('data-geometry="pill"');
    expect(css).toContain("width: max-content");
    expect(css).toContain("backdrop-filter: none");
    /* Soft Neutral passive */
    expect(css).toContain("background: #e2e8f0");
    /* Solid Primary + white (dynamic) — not soft teal wash / solid black default */
    expect(css).toMatch(
      /\[data-tone="primary"\][\s\S]{0,200}--exs-primary-solid/,
    );
    expect(css).toMatch(
      /\[data-tone="primary"\][\s\S]{0,280}color:\s*#ffffff/,
    );
    expect(css).toMatch(
      /\[data-tone="danger"\][\s\S]{0,200}background:\s*#dc2626/,
    );
    expect(css).not.toContain("background: #0f172a");
    expect(css).not.toContain("background: #ccfbf1");
    expect(css).not.toMatch(
      /\[data-tone="neutral"\][\s\S]{0,120}color-mix\([^)]*transparent/,
    );
    expect(studio).toContain("count={1}");
    expect(studio).toContain("count={2}");
    expect(studio).toContain("count={12}");
    expect(studio).toContain("count={99}");
    expect(studio).toContain("count={150}");
  });

  it("defaults CountBadge to primary; urgent → danger", () => {
    const { rerender } = render(createElement(CountBadge, { count: 3 }));
    expect(screen.getByText("3").getAttribute("data-tone")).toBe("primary");

    rerender(createElement(CountBadge, { count: 3, tone: "neutral" }));
    expect(screen.getByText("3").getAttribute("data-tone")).toBe("neutral");

    rerender(createElement(CountBadge, { count: 3, urgent: true }));
    expect(screen.getByText("3").getAttribute("data-tone")).toBe("danger");
  });
});
