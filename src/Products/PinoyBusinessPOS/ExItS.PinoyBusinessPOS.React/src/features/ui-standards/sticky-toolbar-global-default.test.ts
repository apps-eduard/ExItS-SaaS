import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";
import {
  STICKY_TOOLBAR_GLOBAL_DEFAULT_COMMAND,
  STICKY_TOOLBAR_GLOBAL_DIVIDER,
  STICKY_TOOLBAR_GLOBAL_REST_SURFACE,
  STICKY_TOOLBAR_GLOBAL_SCROLLED_SURFACE,
  STICKY_TOOLBAR_GLOBAL_TRANSITION_MS,
  STICKY_TOOLBAR_GLOBAL_Z_INDEX,
  STICKY_TOOLBAR_OFFSET_VAR,
  STICKY_TOOLBAR_SCROLL_ROOT_ATTR,
  STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR,
  STICKY_TOOLBAR_TOPBAR_TEST_ID,
} from "@/features/ui-standards/sticky-toolbar-global-default";

/** …/ExItS.PinoyBusinessPOS.React/src */
const srcDir = resolve(__dirname, "../..");
/** ExItS-Shadcn repository root */
const repoRoot = resolve(srcDir, "../../../../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Sticky Toolbar global default", () => {
  it("locks silk-to-solid recipe (180ms · z-20 · primary scroll · TopBar measure)", () => {
    expect(STICKY_TOOLBAR_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext sticky-toolbar silk-to-solid global-default",
    );
    expect(STICKY_TOOLBAR_GLOBAL_REST_SURFACE).toBe("transparent");
    expect(STICKY_TOOLBAR_GLOBAL_SCROLLED_SURFACE).toContain("--exs-background");
    expect(STICKY_TOOLBAR_GLOBAL_DIVIDER).toContain("--exs-border");
    expect(STICKY_TOOLBAR_GLOBAL_TRANSITION_MS).toBe(EXITS_MOTION_MS.normal);
    expect(STICKY_TOOLBAR_GLOBAL_TRANSITION_MS).toBe(180);
    expect(STICKY_TOOLBAR_GLOBAL_Z_INDEX).toBe(20);
    expect(STICKY_TOOLBAR_OFFSET_VAR).toBe("--exits-sticky-toolbar-offset");
    expect(STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR).toBe(
      "--exits-personal-topbar-height",
    );
    expect(STICKY_TOOLBAR_SCROLL_ROOT_ATTR).toBe("data-primary-scroll");
    expect(STICKY_TOOLBAR_TOPBAR_TEST_ID).toBe("personal-top-bar");
  });

  it("is the ExitsStickyToolbar component default", () => {
    const component = read("components/exits/ExitsStickyToolbar.tsx");
    const css = read("components/exits/exits-sticky-toolbar.css");
    expect(component).toContain("IntersectionObserver");
    expect(component).toContain("STICKY_TOOLBAR_SCROLL_ROOT_ATTR");
    expect(component).toContain("STICKY_TOOLBAR_TOPBAR_TEST_ID");
    expect(component).not.toContain("addEventListener(\"scroll\"");
    expect(component).not.toContain("addEventListener('scroll'");
    expect(css).toContain("background-color: transparent");
    expect(css).toContain('[data-scrolled="true"]');
    expect(css).toContain("var(--exs-background");
    expect(css).toContain("180ms");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("backdrop-filter: none");
    expect(css).not.toContain("blur(");
    expect(css).toContain("box-shadow: none");
  });

  it("is not the Personal record-page chrome (Top Bar Extension owns RULE 28)", () => {
    const hub = read("features/personal/todo/PersonalTodoPages.tsx");
    const rules = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");
    expect(hub).not.toContain("ExitsStickyToolbar");
    expect(hub).toContain("PersonalTopBarExtension");
    expect(rules).toContain("PersonalTopBarExtension");
    expect(rules).toContain("RULE 28");
  });
});
