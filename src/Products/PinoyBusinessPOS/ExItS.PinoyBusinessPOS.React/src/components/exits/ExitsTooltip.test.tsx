import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  ExitsTooltip,
  EXITS_TOOLTIP_HOVER_DELAY_MS,
} from "@/components/exits/ExitsTooltip";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { TOOLTIP_GLOBAL_HOVER_DELAY_MS } from "@/features/ui-standards/tooltip-global-default";

function renderTooltip(ui: ReactElement) {
  return render(
    <MemoryRouter>
      <TooltipProvider delayDuration={TOOLTIP_GLOBAL_HOVER_DELAY_MS} disableHoverableContent>
        {ui}
      </TooltipProvider>
    </MemoryRouter>,
  );
}

describe("ExitsTooltip", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // Animate UI / Radix arrow positioning needs ResizeObserver in jsdom.
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("shows production tooltip after hover delay", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTooltip(
      <ExitsTooltip content="Inventory">
        <button type="button">Inv</button>
      </ExitsTooltip>,
    );

    expect(screen.queryByTestId("exits-tooltip")).not.toBeInTheDocument();
    await user.hover(screen.getByRole("button", { name: "Inv" }));
    vi.advanceTimersByTime(EXITS_TOOLTIP_HOVER_DELAY_MS);
    await waitFor(() => {
      expect(screen.getByTestId("exits-tooltip")).toHaveTextContent("Inventory");
    });
    const tip = screen.getByTestId("exits-tooltip");
    expect(tip).toHaveAttribute("data-shell", "solid");
    expect(tip).toHaveAttribute("data-placement", "top");
    expect(tip.className).toMatch(/exits-tooltip/);
    expect(tip.querySelector('[data-slot="tooltip-arrow"]')).toBeTruthy();
  });

  it("supports side placement for compact sidebars", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTooltip(
      <ExitsTooltip content="Stores" placement="end">
        <button type="button">St</button>
      </ExitsTooltip>,
    );
    await user.hover(screen.getByRole("button", { name: "St" }));
    vi.advanceTimersByTime(EXITS_TOOLTIP_HOVER_DELAY_MS);
    await waitFor(() => {
      expect(screen.getByTestId("exits-tooltip")).toHaveAttribute("data-placement", "end");
    });
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTooltip(
      <ExitsTooltip content="Inventory" disabled>
        <button type="button">Inv</button>
      </ExitsTooltip>,
    );
    await user.hover(screen.getByRole("button", { name: "Inv" }));
    vi.advanceTimersByTime(EXITS_TOOLTIP_HOVER_DELAY_MS + 50);
    expect(screen.queryByTestId("exits-tooltip")).not.toBeInTheDocument();
  });

  it("closes on trigger pointer down (mobile tap)", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderTooltip(
      <ExitsTooltip content="Inventory">
        <button type="button">Inv</button>
      </ExitsTooltip>,
    );
    await user.hover(screen.getByRole("button", { name: "Inv" }));
    vi.advanceTimersByTime(EXITS_TOOLTIP_HOVER_DELAY_MS);
    await waitFor(() => {
      expect(screen.getByTestId("exits-tooltip")).toBeInTheDocument();
    });
    await user.pointer({ keys: "[MouseLeft>]", target: screen.getByRole("button", { name: "Inv" }) });
    await waitFor(() => {
      expect(screen.getByTestId("exits-tooltip")).toHaveAttribute("data-state", "closed");
    });
  });
});