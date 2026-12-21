import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PERSONAL_TOP_BAR_CONTRACT } from "@/features/personal/personal-top-bar-contract";
import {
  PERSONAL_TOP_BAR_EXTENSION_DEFAULT_COMMAND,
  PERSONAL_TOP_BAR_EXTENSION_DECLARATION,
  PERSONAL_TOP_BAR_EXTENSION_INLINE,
  PERSONAL_TOP_BAR_EXTENSION_OWNER,
  PERSONAL_TOP_BAR_EXTENSION_REST_SURFACE,
  PERSONAL_TOP_BAR_EXTENSION_SCROLLED_SURFACE,
  PERSONAL_TOP_BAR_EXTENSION_SEPARATOR,
  PERSONAL_TOP_BAR_EXTENSION_SILK_COVER,
  PERSONAL_TOP_BAR_EXTENSION_TRANSITION_MS,
  PERSONAL_TOP_BAR_SCROLL_TOP_SENTINEL_TEST_ID,
} from "@/design-system/locks/personal-top-bar-extension-global-default";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Personal Top Bar Extension global default", () => {
  it("locks silk-stationary extension recipe", () => {
    expect(PERSONAL_TOP_BAR_EXTENSION_DEFAULT_COMMAND).toBe(
      "ext personal-topbar extension silk-stationary global-default",
    );
    expect(PERSONAL_TOP_BAR_EXTENSION_OWNER).toBe("PersonalTopBar");
    expect(PERSONAL_TOP_BAR_EXTENSION_DECLARATION).toBe("PersonalTopBarExtension");
    expect(PERSONAL_TOP_BAR_EXTENSION_REST_SURFACE).toBe("transparent");
    expect(PERSONAL_TOP_BAR_EXTENSION_SCROLLED_SURFACE).toBe("transparent");
    expect(PERSONAL_TOP_BAR_EXTENSION_SILK_COVER).toBe("synchronized");
    expect(PERSONAL_TOP_BAR_EXTENSION_SEPARATOR).toContain("exs-border");
    expect(PERSONAL_TOP_BAR_EXTENSION_TRANSITION_MS).toBe(0);
    expect(PERSONAL_TOP_BAR_EXTENSION_INLINE).toBe("12px");
    expect(PERSONAL_TOP_BAR_SCROLL_TOP_SENTINEL_TEST_ID).toBe(
      "personal-shell-scroll-top-sentinel",
    );
    expect(PERSONAL_TOP_BAR_CONTRACT.declaration.extension).toBe(
      "PersonalTopBarExtension",
    );
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.transitionMs).toBe(0);
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.scrolledSurface).toBe("transparent");
    expect(PERSONAL_TOP_BAR_CONTRACT.extension.silkCover).toBe("synchronized");
  });

  it("is hosted by PersonalTopBar with synchronized silk cover on To-do", () => {
    const topBar = read("features/personal/PersonalTopBar.tsx");
    const silkCover = read("features/personal/PersonalTopBarSilkCover.tsx");
    const shell = read("features/personal/PersonalShell.tsx");
    const hub = read("features/personal/todo/PersonalTodoPages.tsx");
    const css = read("features/personal/personal-top-bar-extension.css");
    const studio = read(
      "design-studio/design-studio/StudioInputPlaygroundPage.tsx",
    );
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(topBar).toContain("topBarExtension");
    expect(topBar).toContain("PersonalTopBarSilkCover");
    expect(topBar).toContain('data-silk-cover="synchronized"');
    expect(silkCover).toContain("ExitsSignatureBackground");
    expect(silkCover).toContain("--silk-sync-x");
    expect(shell).toContain("personal-shell-scroll-top-sentinel");
    expect(shell).toContain("ExitsSignatureBackground");
    expect(hub).toContain("PersonalTopBarExtension");
    expect(hub).not.toContain("ExitsStickyToolbar");
    expect(css).toContain("personal-top-bar__silk-cover");
    expect(css).toContain("exits-signature-background--topbar-sync");
    expect(css).toContain("transparent !important");
    expect(css).toContain("border-bottom: 1px solid");
    expect(css).not.toContain("blur(");
    expect(css).not.toMatch(/background:\s*var\(--exs-background/);
    expect(studio).toContain("PersonalTopBarExtension");
    expect(studio).toContain("studio-topbar-extension");
    expect(studio).toContain("silk-stationary");
    expect(rule).toContain("RULE 28");
    expect(rule).toContain("PersonalTopBarExtension");
    expect(rule).toContain("PERSONAL_TOP_BAR_EXTENSION_SEPARATOR");
    expect(rule).toContain("ext personal-topbar extension silk-stationary global-default");
  });
});
