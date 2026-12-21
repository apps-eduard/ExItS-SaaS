import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  USER_BUTTON_GLOBAL_AVATAR_SIZE_PX,
  USER_BUTTON_GLOBAL_BACKDROP,
  USER_BUTTON_GLOBAL_DEFAULT_COMMAND,
  USER_BUTTON_GLOBAL_EXPAND_DIRECTION,
  USER_BUTTON_GLOBAL_EXPAND_FROM,
  USER_BUTTON_GLOBAL_OWNER,
  USER_BUTTON_GLOBAL_PANEL_WIDTH_PX,
  USER_BUTTON_GLOBAL_RADIUS,
  USER_BUTTON_GLOBAL_SURFACE,
  USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX,
} from "@/design-system/locks/user-button-global-default";

const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");
const readRepo = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("User Button morph global default", () => {
  it("locks morph recipe", () => {
    expect(USER_BUTTON_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext user-button morph top-end global-default",
    );
    expect(USER_BUTTON_GLOBAL_OWNER).toBe("ExitsUserButton");
    expect(USER_BUTTON_GLOBAL_AVATAR_SIZE_PX).toBe(36);
    expect(USER_BUTTON_GLOBAL_PANEL_WIDTH_PX).toBe(240);
    expect(USER_BUTTON_GLOBAL_RADIUS).toBe("1rem");
    expect(USER_BUTTON_GLOBAL_SURFACE).toContain("--exs-card");
    expect(USER_BUTTON_GLOBAL_EXPAND_FROM).toBe("top-end");
    expect(USER_BUTTON_GLOBAL_EXPAND_DIRECTION).toBe("down-start");
    expect(USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX).toBe(12);
    expect(USER_BUTTON_GLOBAL_BACKDROP).toBe("none");
  });

  it("implements shared layoutId morph and wires Personal TopBar", () => {
    const component = read("components/exits/ExitsUserButton.tsx");
    const css = read("components/exits/exits-user-button.css");
    const account = read("components/exits/AccountMenu.tsx");
    const topBar = read("features/personal/PersonalTopBar.tsx");
    const greeting = read("features/personal/PersonalHomeGreetingBar.tsx");
    const studio = read(
      "design-studio/design-studio/StudioInputPlaygroundPage.tsx",
    );
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");

    expect(component).toContain("layoutId");
    expect(component).toContain("AnimatePresence");
    expect(component).toContain("motion.button");
    expect(component).toContain("visualDuration");
    expect(component).toContain("blur(8px)");
    expect(component).toContain("useReducedMotion");
    expect(component).toContain("USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX");
    expect(component).toContain("--exits-user-btn-right");
    expect(component).toContain('data-expand="down-start"');
    expect(component).not.toContain("DropdownMenu");
    expect(css).toContain("exits-user-button__open");
    expect(css).toContain("position: fixed");
    expect(css).toContain("--exits-user-btn-right");
    expect(css).toContain("transform-origin: top right");
    expect(css).toContain("1rem");
    expect(css).toContain("--exs-elev-subtle");
    expect(account).toContain("ExitsUserButton");
    expect(account).toContain('variant === "home"');
    expect(topBar).toContain('variant="home"');
    expect(greeting).toContain('variant="home"');
    expect(studio).toContain("ExitsUserButton");
    expect(studio).toContain("studio-user-button");
    expect(studio).toContain("down + left");
    expect(rule).toContain("RULE 29");
    expect(rule).toContain("ext user-button morph top-end global-default");
    expect(rule).toContain("down + left");
    expect(rule).toContain("ExitsUserButton");
  });
});
