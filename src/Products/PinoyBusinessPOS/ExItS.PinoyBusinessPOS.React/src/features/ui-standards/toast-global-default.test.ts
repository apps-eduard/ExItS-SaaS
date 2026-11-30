import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TOAST_GLOBAL_DEFAULT_COMMAND,
  TOAST_GLOBAL_DESCRIPTION_SIZE,
  TOAST_GLOBAL_ERROR_MS,
  TOAST_GLOBAL_OWNER,
  TOAST_GLOBAL_PRIMITIVE,
  TOAST_GLOBAL_PROGRESS_HEIGHT,
  TOAST_GLOBAL_RADIUS,
  TOAST_GLOBAL_SUCCESS_MS,
  TOAST_GLOBAL_TITLE_SIZE,
  TOAST_GLOBAL_TITLE_WEIGHT,
  TOAST_GLOBAL_UNDO_MS,
} from "@/features/ui-standards/toast-global-default";

const srcDir = resolve(__dirname, "../..");
const repoRoot = resolve(srcDir, "../../../../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Toast Animate UI global default", () => {
  it("locks Animate UI semantic toast recipe", () => {
    expect(TOAST_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext toast animate-ui semantic global-default",
    );
    expect(TOAST_GLOBAL_OWNER).toBe("ToastProvider");
    expect(TOAST_GLOBAL_PRIMITIVE).toBe(
      "@animate-ui/react/primitives/base-ui/toast",
    );
    expect(TOAST_GLOBAL_RADIUS).toBe("0.75rem");
    expect(TOAST_GLOBAL_TITLE_SIZE).toBe("0.875rem");
    expect(TOAST_GLOBAL_TITLE_WEIGHT).toBe(600);
    expect(TOAST_GLOBAL_DESCRIPTION_SIZE).toBe("0.75rem");
    expect(TOAST_GLOBAL_PROGRESS_HEIGHT).toBe("2px");
    expect(TOAST_GLOBAL_SUCCESS_MS).toBe(4000);
    expect(TOAST_GLOBAL_ERROR_MS).toBe(6000);
    expect(TOAST_GLOBAL_UNDO_MS).toBe(5000);
  });

  it("wires official Animate UI primitive and RULE 30", () => {
    const provider = read("components/exits/ToastProvider.tsx");
    const css = read("components/exits/exits-toast.css");
    const studio = read(
      "features/shadcn-standards/design-studio/StudioToastSection.tsx",
    );
    const sections = read(
      "features/shadcn-standards/design-studio/StudioSections.tsx",
    );
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(provider).toContain(
      'from "@animate-ui/react/primitives/base-ui/toast"',
    );
    expect(provider).toContain("Toast.Provider");
    expect(provider).toContain("Toast.Root");
    expect(provider).toContain("progressBar");
    expect(provider).toContain("useExitsToast");
    expect(provider).toContain("TOAST_GLOBAL_SUCCESS_MS");
    expect(provider).toContain("TOAST_GLOBAL_ERROR_MS");
    expect(provider).not.toContain('from "sonner"');
    expect(css).toContain("data-animate-ui-toast-progress-bar");
    expect(css).toContain("0.75rem");
    expect(css).toContain("0.875rem");
    expect(css).toContain("0.75rem"); /* description 12px */
    expect(css).toContain("data-exits-has-mobile-dock");
    expect(studio).toContain("studio-toast-success");
    expect(studio).toContain("studio-toast-error");
    expect(studio).toContain("studio-toast-undo");
    expect(studio).toContain("studio-toast-stack");
    expect(sections).toContain("StudioToastSection");
    expect(rule).toContain("RULE 30");
    expect(rule).toContain("ext toast animate-ui semantic global-default");
    expect(rule).toContain("@animate-ui/react/primitives/base-ui/toast");
  });
});
