import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../../..");

function readSrc(rel: string) {
  return readFileSync(resolve(root, rel), "utf8");
}

describe("Studio mobile bottom nav V2 — shared ExitsMobileBottomNav", () => {
  const shared = readSrc("components/exits/mobile-nav/ExitsMobileBottomNav.tsx");
  const dock = readSrc(
    "features/shadcn-standards/design-studio/DesignStudioMobileNav.tsx",
  );
  const page = readSrc(
    "features/shadcn-standards/design-studio/DesignStudioPage.tsx",
  );
  const css = readSrc("components/exits/mobile-nav/exits-mobile-nav.css");

  it("exports a production-reusable ExitsMobileBottomNav with layoutId pill", () => {
    expect(shared).toContain("export function ExitsMobileBottomNav");
    expect(shared).toContain("layoutId={`exits-mobile-nav-pill-${layoutId}`}");
    expect(shared).toContain("exitsTween.nav");
    expect(shared).toContain("aria-current");
    expect(shared).toContain("motion.create(Link)");
  });

  it("Design Studio dock mounts the shared nav (no parallel dock buttons)", () => {
    expect(dock).toContain('from "@/components/exits/mobile-nav"');
    expect(dock).toContain("<ExitsMobileBottomNav");
    expect(dock).toContain('layoutId="studio-mobile-dock"');
    expect(dock).not.toContain("exits-design-studio__dock-btn");
  });

  it("Design Studio dock includes Home → Personal Home", () => {
    expect(dock).toContain("PERSONAL_HOME_HREF");
    expect(dock).toContain('id: "personal-home"');
    expect(dock).toContain('label: "Home"');
  });

  it("Studio section selection is URL-driven for Back/Forward", () => {
    expect(page).toContain("useSearchParams");
    expect(page).toContain("STUDIO_SECTION_QUERY");
    expect(page).toContain("parseStudioSectionParam");
  });

  it("styles use --exs-primary tokens and safe-area", () => {
    expect(css).toContain("--exs-primary");
    expect(css).toContain("safe-area-inset-bottom");
    expect(css).toContain("exits-mobile-nav__pill");
  });

  it("supports an opt-in opaque solid surface without changing the default wash", () => {
    expect(shared).toContain('surface?: "default" | "solid"');
    expect(css).toContain('[data-surface="solid"]');
    expect(css).toContain("backdrop-filter: none");
  });
});
