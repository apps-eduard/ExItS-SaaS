import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TOAST_GLOBAL_ACCENT_BORDER,
  TOAST_GLOBAL_ACTION_APPEARANCE,
  TOAST_GLOBAL_DEFAULT_COMMAND,
  TOAST_GLOBAL_DESCRIPTION_SIZE,
  TOAST_GLOBAL_ERROR_MS,
  TOAST_GLOBAL_FUSE_GLOW_INTENSITY,
  TOAST_GLOBAL_FUSE_THICKNESS_PX,
  TOAST_GLOBAL_ICON_SIZE,
  TOAST_GLOBAL_LAYOUT,
  TOAST_GLOBAL_OWNER,
  TOAST_GLOBAL_PRIMITIVE,
  TOAST_GLOBAL_PROGRESS_APPEARANCE,
  TOAST_GLOBAL_PROGRESS_HEIGHT,
  TOAST_GLOBAL_RADIUS,
  TOAST_GLOBAL_SUCCESS_BG,
  TOAST_GLOBAL_SUCCESS_FG,
  TOAST_GLOBAL_SUCCESS_ICON_BG,
  TOAST_GLOBAL_SUCCESS_MS,
  TOAST_GLOBAL_TITLE_SIZE,
  TOAST_GLOBAL_TITLE_WEIGHT,
  TOAST_GLOBAL_DEDUPE_MS,
  TOAST_GLOBAL_UNDO_DISABLES_SWIPE,
  TOAST_GLOBAL_UNDO_HIDES_CLOSE,
  TOAST_GLOBAL_UNDO_MS,
  TOAST_GLOBAL_VIEWPORT_Z_INDEX,
  toastFuseGlowBlurPx,
  toastFuseThicknessPx,
} from "@/design-system/locks/toast-global-default";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Toast Animate UI global default", () => {
  it("locks compact Animate UI semantic toast + gradient fuse recipe", () => {
    expect(TOAST_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext toast animate-ui semantic global-default",
    );
    expect(TOAST_GLOBAL_OWNER).toBe("ToastProvider");
    expect(TOAST_GLOBAL_PRIMITIVE).toBe(
      "@animate-ui/react/primitives/base-ui/toast",
    );
    expect(TOAST_GLOBAL_RADIUS).toBe("0.75rem");
    expect(TOAST_GLOBAL_ICON_SIZE).toBe("2rem");
    expect(TOAST_GLOBAL_TITLE_SIZE).toBe("0.875rem");
    expect(TOAST_GLOBAL_TITLE_WEIGHT).toBe(600);
    expect(TOAST_GLOBAL_DESCRIPTION_SIZE).toBe("0.75rem");
    expect(TOAST_GLOBAL_PROGRESS_HEIGHT).toBe("2px");
    expect(TOAST_GLOBAL_FUSE_THICKNESS_PX).toBe(2);
    expect(TOAST_GLOBAL_PROGRESS_APPEARANCE).toBe("gradient-fuse");
    expect(TOAST_GLOBAL_FUSE_GLOW_INTENSITY).toBe(0.45);
    expect(toastFuseThicknessPx(0)).toBe(1);
    expect(toastFuseThicknessPx(9)).toBe(4);
    expect(toastFuseGlowBlurPx(0.45)).toBe(3.6);
    expect(TOAST_GLOBAL_LAYOUT).toBe("icon-message-action-close");
    expect(TOAST_GLOBAL_ACCENT_BORDER).toBe(false);
    expect(TOAST_GLOBAL_ACTION_APPEARANCE).toBe("outline");
    expect(TOAST_GLOBAL_UNDO_HIDES_CLOSE).toBe(true);
    expect(TOAST_GLOBAL_UNDO_DISABLES_SWIPE).toBe(true);
    expect(TOAST_GLOBAL_SUCCESS_BG).toBe("#E8F3E9");
    expect(TOAST_GLOBAL_SUCCESS_ICON_BG).toBe("#D5E9D9");
    expect(TOAST_GLOBAL_SUCCESS_FG).toBe("#21843A");
    expect(TOAST_GLOBAL_SUCCESS_MS).toBe(4000);
    expect(TOAST_GLOBAL_ERROR_MS).toBe(6000);
    expect(TOAST_GLOBAL_UNDO_MS).toBe(5000);
    expect(TOAST_GLOBAL_VIEWPORT_Z_INDEX).toBe(95);
    expect(TOAST_GLOBAL_DEDUPE_MS).toBe(2500);
  });

  it("wires official Animate UI primitive, gradient fuse, Undo protection, and RULE 30", () => {
    const provider = read("components/exits/ToastProvider.tsx");
    const css = read("components/exits/exits-toast.css");
    const deleted = read("features/personal/DeletedContactsPage.tsx");
    const studio = read(
      "design-studio/design-studio/StudioToastSection.tsx",
    );
    const sections = read(
      "design-studio/design-studio/StudioSections.tsx",
    );
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(provider).toContain(
      'from "@animate-ui/react/primitives/base-ui/toast"',
    );
    expect(provider).toContain("Toast.Provider");
    expect(provider).toContain("Toast.Root");
    expect(provider).toContain("progressBar");
    expect(provider).toContain("useExitsToast");
    expect(provider).toContain("toastHasProtectedUndo");
    expect(provider).toContain("undoFiredRef");
    expect(provider).toContain("data-progress");
    expect(provider).toContain("data-undo-protected");
    expect(provider).toContain("setAppearancePreview");
    expect(provider).toContain("TOAST_GLOBAL_SUCCESS_MS");
    expect(provider).toContain("TOAST_GLOBAL_ERROR_MS");
    expect(provider).toContain("TOAST_GLOBAL_DEDUPE_MS");
    expect(provider).not.toContain('from "sonner"');
    expect(css).toContain("data-animate-ui-toast-progress-bar");
    expect(css).toContain("z-index: 95");
    expect(css).toContain('data-progress="gradient-fuse"');
    expect(css).toContain("linear-gradient");
    expect(css).toContain("--exits-toast-fuse-thickness");
    expect(css).toContain("--exits-toast-fuse-glow");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("bottom: 0");
    expect(css).not.toContain("top: 0;");
    expect(css).toContain("0.75rem");
    expect(css).toContain("0.875rem");
    expect(css).toContain("#e8f3e9");
    expect(css).toContain("#d5e9d9");
    expect(css).toContain("#21843a");
    expect(css).toContain("align-items: center");
    expect(css).not.toContain("exits-toast-accent");
    expect(css).not.toContain(".exits-toast::before");
    expect(css).toContain("text-decoration: none");
    expect(deleted).not.toContain("ExitsConfirmDialog");
    expect(deleted).toContain("mutateAsync(contactId)");
    expect(deleted).toContain("toast.success");
    expect(studio).toContain("studio-toast-success");
    expect(studio).toContain("studio-toast-error");
    expect(studio).toContain("studio-toast-undo");
    expect(studio).toContain("studio-toast-stack");
    expect(studio).toContain("studio-toast-progress");
    expect(studio).toContain("studio-toast-fuse-thickness");
    expect(studio).toContain("studio-toast-undo-toggle");
    expect(studio).toContain("useToastAppearancePreview");
    expect(sections).toContain("StudioToastSection");
    expect(rule).toContain("RULE 30");
    expect(rule).toContain("ext toast animate-ui semantic global-default");
    expect(rule).toContain("@animate-ui/react/primitives/base-ui/toast");
    expect(rule).toContain("icon-message-action-close");
    expect(rule).toContain("Gradient Fuse");
    expect(rule).toContain("Undo protection");
  });
});
