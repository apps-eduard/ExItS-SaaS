import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ShellHomeButton } from "@/components/exits/ShellHomeButton";
import { TooltipProvider } from "@/components/shadcn/tooltip";

function renderHome(ui: ReactElement) {
  return render(
    <TooltipProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </TooltipProvider>,
  );
}

describe("ShellHomeButton", () => {
  it("links to the supplied home href", () => {
    renderHome(<ShellHomeButton to="/personal" label="Home" testId="shell-home-button" />);

    const link = screen.getByTestId("shell-home-button");
    expect(link).toHaveAttribute("href", "/personal");
    expect(link).toHaveAttribute("aria-label", "Home");
  });

  it("cancels navigation when onBeforeNavigate returns false", () => {
    const onBeforeNavigate = vi.fn(() => false);
    renderHome(
      <ShellHomeButton
        to="/personal/home"
        label="Home"
        testId="shell-home-button"
        onBeforeNavigate={onBeforeNavigate}
      />,
    );

    const link = screen.getByTestId("shell-home-button");
    fireEvent.click(link);
    expect(onBeforeNavigate).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute("href", "/personal/home");
  });
});
