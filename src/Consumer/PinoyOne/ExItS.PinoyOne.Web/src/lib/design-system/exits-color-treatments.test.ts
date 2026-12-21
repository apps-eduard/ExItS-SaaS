import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXITS_ATTENTION_SEVERITIES,
  EXITS_COLOR_TREATMENTS,
  EXITS_COLOR_TREATMENT_META,
  EXITS_HOME_QA_COLOR_MAP,
  EXITS_HOME_QA_PRODUCTION_TREATMENT,
} from "@/lib/design-system/exits-color-treatments";

const css = readFileSync(
  resolve(__dirname, "../../styles/exits-color-treatments.css"),
  "utf8",
);
const ds = readFileSync(
  resolve(__dirname, "../../styles/exits-2030-design-system.css"),
  "utf8",
);
const homeCss = readFileSync(
  resolve(__dirname, "../../features/personal/home-v3/personal-home-v3-page.css"),
  "utf8",
);
const qaCss = readFileSync(
  resolve(__dirname, "../../components/exits/exits-quick-actions.css"),
  "utf8",
);

describe("ExItS color treatments", () => {
  it("locks seven distinct treatment ids in order", () => {
    expect([...EXITS_COLOR_TREATMENTS]).toEqual([
      "soft",
      "muted",
      "muted-gradient",
      "vibrant-solid",
      "vibrant-gradient-solid",
      "solid-gradient",
      "solid",
    ]);
    expect(EXITS_COLOR_TREATMENT_META).toHaveLength(7);
  });

  it("centralizes treatment CSS tokens and Accent Edge", () => {
    expect(css).toContain("--exs-ct-indigo-vibrant-solid-bg: #635bff");
    expect(css).toContain("--exs-ct-teal-vibrant-solid-bg: #048578");
    expect(css).toContain("--exs-ct-rose-vibrant-solid-bg: #e2294c");
    expect(css).toContain("--exs-ct-teal-vibrant-solid-fg: #ffffff");
    expect(css).toContain("--exs-ct-blue-vibrant-solid-bg: #1e6ef4");
    expect(css).toContain("--exs-color-treatment-angle: 145deg");
    expect(css).toContain(".exits-accent-edge");
    expect(css).toContain("width: 3px");
    expect(ds).toContain("--exs-elev-subtle:");
  });

  it("wires Home Quick Actions to Vibrant Solid tokens", () => {
    expect(EXITS_HOME_QA_PRODUCTION_TREATMENT).toBe("vibrant-solid");
    expect(EXITS_HOME_QA_COLOR_MAP.business).toBe("indigo");
    expect(homeCss).toContain("var(--exs-ct-indigo-vibrant-solid-bg");
    expect(qaCss).toContain("var(--exs-ct-indigo-vibrant-solid-bg");
    expect(qaCss).toContain("var(--exs-elev-subtle)");
    expect(qaCss).not.toContain("--hv3-qa-business-bg: #e0e7ff");
  });

  it("keeps Needs Attention outer surface neutral with severity accents", () => {
    expect(homeCss).toContain("background: #ffffff");
    expect(homeCss).toContain("exits-accent-edge");
    expect(homeCss).toContain("--exits-warning, #ff5722");
    expect([...EXITS_ATTENTION_SEVERITIES]).toEqual([
      "critical",
      "warning",
      "information",
      "success",
    ]);
  });
});
