import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { ShellSidebarModeButton } from "@/components/exits/ShellSidebarModeButton";
import {
  defaultUiPreferences,
  readUiPreferences,
  UI_PREFERENCES_STORAGE_KEY,
  writeUiPreferences,
} from "@/lib/preferences/ui-preferences";

function renderButton() {
  return render(
    <AppProviders>
      <MemoryRouter>
        <ShellSidebarModeButton />
      </MemoryRouter>
    </AppProviders>,
  );
}

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("topbar sidebar mode cycle", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
    window.localStorage.removeItem(UI_PREFERENCES_STORAGE_KEY);
    writeUiPreferences({ ...defaultUiPreferences, navigationMode: "standard" });
    document.documentElement.dataset.navigationMode = "standard";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is placed only on the desktop Personal topbar leading slot", () => {
    const topBar = readFileSync(
      resolve(__dirname, "../../features/personal/PersonalTopBar.tsx"),
      "utf8",
    );
    expect(topBar).toMatch(/isDesktop \? \(\s*<ShellSidebarModeButton/);
    expect(topBar).toContain('data-testid="personal-top-bar-leading"');
  });

  it("cycles standard → compact → hidden → standard and persists", async () => {
    const user = userEvent.setup();
    renderButton();

    const button = screen.getByTestId("shell-sidebar-mode-button");
    expect(button).toHaveAttribute("data-navigation-mode", "standard");
    expect(button).toHaveAttribute("aria-label", "Show sidebar icons only");

    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-navigation-mode", "compact"));
    expect(document.documentElement.dataset.navigationMode).toBe("compact");
    expect(readUiPreferences().navigationMode).toBe("compact");
    expect(button).toHaveAttribute("aria-label", "Hide sidebar");

    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-navigation-mode", "hidden"));
    expect(document.documentElement.dataset.navigationMode).toBe("hidden");
    expect(readUiPreferences().navigationMode).toBe("hidden");
    expect(button).toHaveAttribute("aria-label", "Show full sidebar");

    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute("data-navigation-mode", "standard"));
    expect(document.documentElement.dataset.navigationMode).toBe("standard");
    expect(readUiPreferences().navigationMode).toBe("standard");
  });
});
