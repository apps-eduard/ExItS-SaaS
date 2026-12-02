import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const selectSrc = readFileSync(
  resolve(__dirname, "./ExitsSelect.tsx"),
  "utf8",
);
const multiSrc = readFileSync(
  resolve(__dirname, "./ExitsMultiSelect.tsx"),
  "utf8",
);
const dateCss = readFileSync(
  resolve(__dirname, "./date/exits-date-field.css"),
  "utf8",
);
const focusCss = readFileSync(
  resolve(__dirname, "../shadcn/input-focus-motion.css"),
  "utf8",
);

describe("ExitsSelect Field Foundation lock (LOCKED)", () => {
  it("uses Animate UI Dropdown + Field trigger + Hover Glide (not legacy receive-stock)", () => {
    expect(selectSrc).toContain('@/components/shadcn/dropdown-menu');
    expect(selectSrc).toContain("ExitsFieldTrigger");
    expect(selectSrc).toContain("ExitsDropdownHoverGlide");
    expect(selectSrc).toContain("EXITS_DROPDOWN_OPTION_BASE_CLASS");
    expect(selectSrc).not.toContain("receive-stock-category-trigger");
    expect(selectSrc).not.toContain("receive-stock-category-menu");
    expect(selectSrc).not.toContain('@/components/ui/dropdown-menu');
  });

  it("keeps MultiSelect on the same Field Foundation + Animate UI path", () => {
    expect(multiSrc).toContain('@/components/shadcn/dropdown-menu');
    expect(multiSrc).toContain("ExitsFieldTrigger");
    expect(multiSrc).toContain("ExitsDropdownHoverGlide");
    expect(multiSrc).not.toContain("receive-stock-category-trigger");
    expect(multiSrc).not.toContain("receive-stock-category-menu");
    expect(multiSrc).not.toContain('@/components/ui/dropdown-menu');
  });

  it("uses integrated field search + 2px panel offset (not panel textbox)", () => {
    expect(selectSrc).toContain("DROPDOWN_PANEL_SIDE_OFFSET_PX");
    expect(selectSrc).toContain("searchRef");
    expect(selectSrc).not.toContain("ExitsEmbeddedSearchInput");
    expect(multiSrc).toContain("DROPDOWN_PANEL_SIDE_OFFSET_PX");
    expect(multiSrc).toContain("searchRef");
    expect(multiSrc).not.toContain("ExitsEmbeddedSearchInput");
  });

  it("keeps date/time triggers on opaque Field surface (not transparent)", () => {
    expect(dateCss).toContain(
      "background: var(--exs-field-surface, var(--exs-card, #ffffff))",
    );
    expect(dateCss).toContain("box-shadow: none");
    expect(dateCss).not.toMatch(
      /\.exits-date-field__trigger\s*\{[^}]*background:\s*transparent/,
    );
  });

  it("keeps Signature Accent Edge shell on opaque Field surface", () => {
    expect(focusCss).toContain(
      "background: var(--exs-field-surface, var(--exs-card, #ffffff))",
    );
    expect(focusCss).not.toMatch(
      /signature-accent-edge"\]\s*\{[^}]*background:\s*transparent/,
    );
    expect(focusCss).not.toContain(
      "background: color-mix(in srgb, var(--input) 30%, transparent)",
    );
  });
});
