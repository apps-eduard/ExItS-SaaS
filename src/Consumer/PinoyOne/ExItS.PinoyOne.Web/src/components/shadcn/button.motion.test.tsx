import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Button } from "@/components/shadcn/button";
import {
  BUTTON_MOTION_DEFAULT,
  BUTTON_MOTION_PRESETS,
  BUTTON_MOTION_USAGE,
} from "@/components/shadcn/button-motion";
import {
  resetExitsReducedMotionStoreForTests,
} from "@/lib/motion/use-exits-reduced-motion";

function installMatchMediaMock() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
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
}

beforeEach(() => {
  installMatchMediaMock();
  resetExitsReducedMotionStoreForTests();
  document.documentElement.removeAttribute("data-reduced-motion");
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-reduced-motion");
  resetExitsReducedMotionStoreForTests();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Button motion presets", () => {
  it("defaults to press and preserves data-slot / variants", () => {
    expect(BUTTON_MOTION_DEFAULT).toBe("press");
    render(<Button>Save</Button>);
    const btn = screen.getByRole("button", { name: "Save" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-motion", "press");
    expect(btn).toHaveAttribute("data-variant", "default");
    expect(btn).toHaveAttribute("data-elevation", "none");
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

  it("documents flip as CSS keyframes (not Motion)", () => {
    const css = readFileSync(
      resolve(__dirname, "button-motion.css"),
      "utf8",
    );
    const ts = readFileSync(
      resolve(__dirname, "button-motion.ts"),
      "utf8",
    );
    expect(css).toContain("@keyframes exits-button-flip-y");
    expect(css).toMatch(/Flip — CSS keyframes/);
    expect(ts).toMatch(/flip → CSS/);
    expect(ts).not.toMatch(/flip → Motion/);
  });

  it("does not set permanent will-change on idle press buttons", () => {
    const css = readFileSync(
      resolve(__dirname, "button-motion.css"),
      "utf8",
    );
    // Idle press rule must not promote a compositor layer forever
    expect(css).not.toMatch(
      /\.exits-button\[data-motion="press"\]\s*\{[^}]*will-change:\s*transform/,
    );
    expect(css).toMatch(
      /\.exits-button\[data-motion="press"\]:not\(:disabled\):active/,
    );
    // will-change only while flip is animating
    expect(css).toMatch(
      /\[data-flipping="true"\][^{]*\{[^}]*will-change:\s*transform/,
    );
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

  it("fires onClick once per activation (no duplicate from effects)", () => {
    const onClick = vi.fn();
    render(
      <Button motion="ripple" onClick={onClick}>
        Add Sale
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add Sale" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Add Sale" }));
    expect(onClick).toHaveBeenCalledTimes(2);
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
    fireEvent.animationEnd(btn);
    expect(btn).not.toHaveAttribute("data-flipping");
  });

  it("restarts flip on rapid clicks without leaving stale state", () => {
    vi.stubGlobal(
      "requestAnimationFrame",
      (cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      },
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    render(<Button motion="flip">Flip</Button>);
    const btn = screen.getByRole("button", { name: "Flip" });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("data-flipping", "true");
    fireEvent.click(btn);
    // Restart path clears then re-applies on the same frame stub
    expect(btn).toHaveAttribute("data-flipping", "true");
    fireEvent.animationEnd(btn);
    expect(btn).not.toHaveAttribute("data-flipping");
  });

  it("cancels pending flip rAF on unmount during animation restart", () => {
    const cancelSpy = vi.fn();
    let pending: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      pending = cb;
      return 42;
    });
    vi.stubGlobal("cancelAnimationFrame", cancelSpy);

    const { unmount } = render(<Button motion="flip">Flip</Button>);
    const btn = screen.getByRole("button", { name: "Flip" });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("data-flipping", "true");
    // Second click schedules rAF restart
    fireEvent.click(btn);
    expect(pending).not.toBeNull();
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
    // Flushing the cancelled callback must not throw / set state
    expect(() => pending?.(0)).not.toThrow();
  });

  it("does not flip when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button motion="flip" disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Disabled" });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(btn).not.toHaveAttribute("data-flipping", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("supports keyboard Enter and Space activation for flip", () => {
    const onClick = vi.fn();
    render(
      <Button motion="flip" onClick={onClick}>
        Flip
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Flip" });
    btn.focus();
    fireEvent.keyDown(btn, { key: "Enter", code: "Enter" });
    fireEvent.click(btn); // jsdom synthesizes click from activation in browsers; call explicitly for parity
    expect(onClick).toHaveBeenCalled();
    expect(btn).toHaveAttribute("data-flipping", "true");

    fireEvent.animationEnd(btn);
    onClick.mockClear();
    fireEvent.keyDown(btn, { key: " ", code: "Space" });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("clears flip when reduced-motion attribute turns on mid-animation", async () => {
    render(<Button motion="flip">Flip</Button>);
    const btn = screen.getByRole("button", { name: "Flip" });
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("data-flipping", "true");

    await act(async () => {
      document.documentElement.setAttribute("data-reduced-motion", "true");
    });

    expect(btn).not.toHaveAttribute("data-flipping", "true");
  });
});
