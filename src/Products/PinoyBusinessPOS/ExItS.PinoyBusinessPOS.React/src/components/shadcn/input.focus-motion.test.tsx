import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Input } from "@/components/shadcn/input";
import {
  INPUT_FOCUS_MOTION_DEFAULT,
  INPUT_FOCUS_MOTION_PRESETS,
  INPUT_FOCUS_MOTION_USAGE,
} from "@/components/shadcn/input-focus-motion";
import { resetExitsReducedMotionStoreForTests } from "@/lib/motion/use-exits-reduced-motion";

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
  vi.unstubAllGlobals();
});

describe("Input focusMotion presets", () => {
  it("defaults to none and preserves data-slot / sizes", () => {
    render(<Input aria-label="Name" placeholder="Name" />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toHaveAttribute("data-slot", "input");
    expect(input).toHaveAttribute("data-focus-motion", INPUT_FOCUS_MOTION_DEFAULT);
    expect(input).toHaveAttribute("data-size", "default");
    expect(input).toHaveClass("exits-input");
    expect(input.parentElement?.getAttribute("data-slot")).not.toBe("input-shell");
  });

  it("exposes every preset and usage strings", () => {
    expect(INPUT_FOCUS_MOTION_PRESETS).toEqual([
      "none",
      "reveal",
      "glow",
      "running",
      "underline",
    ]);
    for (const preset of INPUT_FOCUS_MOTION_PRESETS) {
      expect(INPUT_FOCUS_MOTION_USAGE[preset]).toContain("Input");
    }
  });

  it("documents CSS ownership and no idle will-change", () => {
    const css = readFileSync(
      resolve(__dirname, "input-focus-motion.css"),
      "utf8",
    );
    const ts = readFileSync(
      resolve(__dirname, "input-focus-motion.ts"),
      "utf8",
    );
    expect(ts).toMatch(/CSS-first|CSS on the input/);
    expect(css).not.toMatch(/will-change:\s*transform/);
    expect(css).toContain("@keyframes exits-input-run-accent");
  });

  it("sets data-focus-motion for reveal / glow without a shell", () => {
    const { rerender } = render(
      <Input focusMotion="reveal" aria-label="Reveal" />,
    );
    expect(screen.getByRole("textbox", { name: "Reveal" })).toHaveAttribute(
      "data-focus-motion",
      "reveal",
    );
    expect(
      screen.getByRole("textbox", { name: "Reveal" }).parentElement?.getAttribute(
        "data-slot",
      ),
    ).not.toBe("input-shell");

    rerender(<Input focusMotion="glow" aria-label="Glow" />);
    expect(screen.getByRole("textbox", { name: "Glow" })).toHaveAttribute(
      "data-focus-motion",
      "glow",
    );
  });

  it("wraps running / underline in a shell and runs once on focus", () => {
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());

    render(<Input focusMotion="running" aria-label="Running" />);
    const input = screen.getByRole("textbox", { name: "Running" });
    const shell = input.parentElement;
    expect(shell).toHaveAttribute("data-slot", "input-shell");
    expect(shell).toHaveAttribute("data-focus-motion", "running");

    fireEvent.focus(input);
    expect(shell).toHaveAttribute("data-running", "true");

    fireEvent.animationEnd(shell!, {
      animationName: "exits-input-run-accent",
    });
    expect(shell).not.toHaveAttribute("data-running", "true");

    fireEvent.blur(input);
    expect(shell).not.toHaveAttribute("data-running", "true");
  });

  it("cancels pending running rAF on unmount", () => {
    const cancelSpy = vi.fn();
    let pending: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      pending = cb;
      return 7;
    });
    vi.stubGlobal("cancelAnimationFrame", cancelSpy);

    const { unmount } = render(
      <Input focusMotion="running" aria-label="Running" />,
    );
    fireEvent.focus(screen.getByRole("textbox", { name: "Running" }));
    expect(pending).not.toBeNull();
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(7);
    expect(() => pending?.(0)).not.toThrow();
  });

  it("underline uses a shell", () => {
    render(<Input focusMotion="underline" aria-label="Underline" />);
    const input = screen.getByRole("textbox", { name: "Underline" });
    expect(input.parentElement).toHaveAttribute("data-slot", "input-shell");
    expect(input.parentElement).toHaveAttribute("data-focus-motion", "underline");
  });

  it("forwards ref to the native input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} focusMotion="glow" aria-label="Ref" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toHaveAttribute("data-focus-motion", "glow");
  });

  it("does not start running when disabled", () => {
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    render(<Input focusMotion="running" disabled aria-label="Off" />);
    const input = screen.getByRole("textbox", { name: "Off" });
    expect(input).toBeDisabled();
    // disabled → no shell
    expect(input.parentElement?.getAttribute("data-slot")).not.toBe("input-shell");
  });

  it("keeps validation priority (no running shell when aria-invalid)", () => {
    render(
      <Input focusMotion="running" aria-invalid aria-label="Bad" defaultValue="x" />,
    );
    const input = screen.getByRole("textbox", { name: "Bad" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.parentElement?.getAttribute("data-slot")).not.toBe("input-shell");
  });

  it("supports password / search / number types", () => {
    const { rerender } = render(
      <Input type="password" focusMotion="reveal" aria-label="Password" />,
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");

    rerender(<Input type="search" focusMotion="glow" aria-label="Search" />);
    expect(screen.getByLabelText("Search")).toHaveAttribute("type", "search");

    rerender(<Input type="number" focusMotion="underline" aria-label="Amount" />);
    expect(screen.getByLabelText("Amount")).toHaveAttribute("type", "number");
  });

  it("does not fire duplicate submit from focus handlers on Enter", () => {
    const onFocus = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Input
          focusMotion="reveal"
          aria-label="Field"
          onFocus={onFocus}
          onKeyDown={onKeyDown}
        />
        <button type="submit">Save</button>
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "Field" });
    fireEvent.focus(input);
    expect(onFocus).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    // focusMotion must not synthesize extra key handlers
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("preserves readOnly focus without blocking focus events", () => {
    const onFocus = vi.fn();
    render(
      <Input
        focusMotion="reveal"
        readOnly
        aria-label="Readonly"
        onFocus={onFocus}
      />,
    );
    fireEvent.focus(screen.getByRole("textbox", { name: "Readonly" }));
    expect(onFocus).toHaveBeenCalledTimes(1);
  });
});
