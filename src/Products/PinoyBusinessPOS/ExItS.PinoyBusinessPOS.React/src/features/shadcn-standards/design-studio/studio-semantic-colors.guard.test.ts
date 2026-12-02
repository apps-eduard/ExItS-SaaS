import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Design Studio Semantic Colors live showcase", () => {
  it("Foundations mounts the shared semantic showcase (not a fake palette)", () => {
    const sections = read("features/shadcn-standards/design-studio/StudioSections.tsx");
    expect(sections).toContain("StudioSemanticColorsSection");
    expect(sections).toContain("Semantic Colors");
  });

  it("showcase imports real Badge, Alert, StatusIndicator, Button, and toast", () => {
    const showcase = read(
      "features/shadcn-standards/design-studio/StudioSemanticColorsSection.tsx",
    );
    expect(showcase).toContain('from "@/components/shadcn/badge"');
    expect(showcase).toContain('from "@/components/shadcn/alert"');
    expect(showcase).toContain('from "@/components/shadcn/button"');
    expect(showcase).toContain('from "@/components/exits/ExitsStatusIndicator"');
    expect(showcase).toContain('from "@/components/exits/ToastProvider"');
    expect(showcase).toContain("useExitsToast");
    expect(showcase).toContain("EXITS_SEMANTIC_TONE_META");
    expect(showcase).toContain("--exs-${tone}-border");
    expect(showcase).toContain('data-testid="studio-semantic-colors"');
  });

  it("Badge and Alert support tone + appearance APIs", () => {
    const badge = read("components/shadcn/badge.tsx");
    const alert = read("components/shadcn/alert.tsx");
    expect(badge).toContain("tone?:");
    expect(badge).toContain("appearance?:");
    expect(alert).toContain("tone?:");
    expect(alert).toContain("appearance?:");
    expect(alert).toContain('data-slot="alert"');
  });
});
