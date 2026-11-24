import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { createRef } from "react";
import { Button } from "@/components/shadcn/button";
import {
  BUTTON_MOTION_DEFAULT,
  BUTTON_MOTION_PRESETS,
  BUTTON_MOTION_USAGE,
} from "@/components/shadcn/button-motion";

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

describe("Button motion presets", () => {
  it("defaults to none and preserves data-slot / variants", () => {
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-motion", BUTTON_MOTION_DEFAULT);
    expect(btn).toHaveAttribute("data-variant", "default");
    expect(btn.className).toContain("exits-button");
  });

  it("exposes every preset and copyable usage strings", () => {
    expect(BUTTON_MOTION_PRESETS).toEqual([
      "none",
      "press",
      "ripple",
      "flip",
      "shimmer",
    ]);
    for (const preset of BUTTON_MOTION_PRESETS) {
      expect(BUTTON_MOTION_USAGE[preset]).toContain("Button");
    }
  });

  it("sets data-motion for press / ripple / flip / shimmer", () => {
    const { rerender } = render(<Button motion="press">Press</Button>);
    expect(screen.getByRole("button", { name: "Press" })).toHaveAttribute(
      "data-motion",
      "press",
    );

    rerender(<Button motion="ripple">Ripple</Button>);
    expect(screen.getByRole("button", { name: "Ripple" })).toHaveAttribute(
      "data-motion",
      "ripple",
    );

    rerender(<Button motion="flip">Flip</Button>);
    expect(screen.getByRole("button", { name: "Flip" })).toHaveAttribute(
      "data-motion",
      "flip",
    );

    rerender(<Button motion="shimmer">Shimmer</Button>);
    expect(screen.getByRole("button", { name: "Shimmer" })).toHaveAttribute(
      "data-motion",
      "shimmer",
    );
  });

  it("fires onClick once for motion presets", () => {
    const onClick = vi.fn();
    render(
      <Button motion="ripple" onClick={onClick}>
        Add Sale
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add Sale" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("forwards ref on the host button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} motion="press">
        Ref
      </Button>,
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toHaveTextContent("Ref");
  });

  it("keeps asChild composition and degrades complex motion to press", () => {
    render(
      <Button asChild motion="ripple">
        <a href="#details">View Details</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "View Details" });
    expect(link).toHaveAttribute("href", "#details");
    expect(link).toHaveAttribute("data-motion", "press");
  });

  it("keeps flip host and toggles data-flipping on click", () => {
    render(<Button motion="flip">Flip</Button>);
    const btn = screen.getByRole("button", { name: "Flip" });
    expect(btn).toHaveAttribute("data-motion", "flip");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("data-flipping", "true");
    fireEvent.animationEnd(btn, { animationName: "exits-button-flip-y" });
    expect(btn).not.toHaveAttribute("data-flipping");
  });

  it("does not flip when disabled", () => {
    render(
      <Button motion="flip" disabled>
        Disabled
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Disabled" });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(btn).not.toHaveAttribute("data-flipping", "true");
  });
});
