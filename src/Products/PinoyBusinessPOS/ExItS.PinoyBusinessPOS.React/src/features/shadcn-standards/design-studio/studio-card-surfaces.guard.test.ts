import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  STUDIO_CARD_SURFACES,
  STUDIO_CARD_SURFACE_SAMPLE,
} from "@/features/shadcn-standards/design-studio/studio-card-surfaces";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Studio card surface collection", () => {
  it("defines seven evaluation surfaces with shared sample content", () => {
    expect(STUDIO_CARD_SURFACES).toHaveLength(7);
    expect(STUDIO_CARD_SURFACES.map((s) => s.id)).toEqual([
      "plain",
      "soft-solid",
      "gradient",
      "chrome",
      "mesh-gradient",
      "accent-edge",
      "elevated",
    ]);
    expect(STUDIO_CARD_SURFACE_SAMPLE.title).toBe("Total Balance");
    expect(STUDIO_CARD_SURFACE_SAMPLE.amountLabel).toBe("₱128,500.00");
    expect(STUDIO_CARD_SURFACE_SAMPLE.delta).toBe("+8.5%");
    expect(STUDIO_CARD_SURFACE_SAMPLE.caption).toBe("This month");
  });

  it("marks Plain/Gradient/Chrome existing and the rest proposed", () => {
    const byId = Object.fromEntries(STUDIO_CARD_SURFACES.map((s) => [s.id, s.status]));
    expect(byId.plain).toBe("existing");
    expect(byId.gradient).toBe("existing");
    expect(byId.chrome).toBe("existing");
    expect(byId["soft-solid"]).toBe("proposed");
    expect(byId["mesh-gradient"]).toBe("proposed");
    expect(byId["accent-edge"]).toBe("proposed");
    expect(byId.elevated).toBe("proposed");
  });

  it("mounts the showcase in Design Studio Card section only", () => {
    const sections = read("features/shadcn-standards/design-studio/StudioSections.tsx");
    expect(sections).toContain("StudioCardSurfaceShowcase");
    expect(sections).toContain("studio-card-surface-collection");
    expect(read("features/personal/PersonalShell.tsx")).not.toContain(
      "StudioCardSurfaceShowcase",
    );
  });
});
