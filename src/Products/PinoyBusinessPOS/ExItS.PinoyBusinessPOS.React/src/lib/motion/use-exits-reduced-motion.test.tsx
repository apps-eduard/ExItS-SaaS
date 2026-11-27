import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { Button } from "@/components/shadcn/button";
import {
  getExitsReducedMotionStoreDiagnostics,
  resetExitsReducedMotionStoreForTests,
  useExitsReducedMotion,
} from "@/lib/motion/use-exits-reduced-motion";

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const mql = {
    matches,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((type: string, handler: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.add(handler);
    }),
    removeEventListener: vi.fn((type: string, handler: (event: MediaQueryListEvent) => void) => {
      if (type === "change") listeners.delete(handler);
    }),
    dispatchEvent: vi.fn(),
    /** Test helper */
    __setMatches(next: boolean) {
      (mql as { matches: boolean }).matches = next;
      const event = { matches: next } as MediaQueryListEvent;
      for (const listener of listeners) listener(event);
    },
  };
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation(() => mql),
  });
  return mql;
}

describe("useExitsReducedMotion shared store", () => {
  let mql: ReturnType<typeof mockMatchMedia>;

  beforeEach(() => {
    resetExitsReducedMotionStoreForTests();
    document.documentElement.removeAttribute("data-reduced-motion");
    document.body.querySelectorAll("[data-reduced-motion]").forEach((el) => {
      el.removeAttribute("data-reduced-motion");
    });
    mql = mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    resetExitsReducedMotionStoreForTests();
  });

  it("shares one observer across many consumers (100 Buttons)", () => {
    const ConstructSpy = vi.fn();
    const Original = globalThis.MutationObserver;
    globalThis.MutationObserver = class extends Original {
      constructor(callback: MutationCallback) {
        ConstructSpy();
        super(callback);
      }
    } as typeof MutationObserver;

    try {
      render(
        <div>
          {Array.from({ length: 100 }, (_, i) => (
            <Button key={i} motion="press">
              B{i}
            </Button>
          ))}
        </div>,
      );

      expect(screen.getAllByRole("button")).toHaveLength(100);
      const diag = getExitsReducedMotionStoreDiagnostics();
      expect(diag.subscriberCount).toBe(100);
      expect(diag.observerActive).toBe(true);
      expect(diag.mediaListenerActive).toBe(true);
      // One shared MutationObserver for the document store (not 100)
      expect(ConstructSpy).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.MutationObserver = Original;
    }
  });

  it("updates all consumers when Studio data-reduced-motion changes at runtime", async () => {
    const { result, rerender } = renderHook(() => useExitsReducedMotion());
    const second = renderHook(() => useExitsReducedMotion());

    expect(result.current).toBe(false);
    expect(second.result.current).toBe(false);

    const shell = document.createElement("div");
    shell.setAttribute("data-reduced-motion", "false");
    document.body.appendChild(shell);

    await act(async () => {
      shell.setAttribute("data-reduced-motion", "true");
      // MutationObserver is async microtask in jsdom — flush
      await Promise.resolve();
      await new Promise((r) => setTimeout(r, 0));
    });

    rerender();
    second.rerender();

    expect(result.current).toBe(true);
    expect(second.result.current).toBe(true);
    expect(getExitsReducedMotionStoreDiagnostics().snapshot).toBe(true);

    await act(async () => {
      shell.setAttribute("data-reduced-motion", "false");
      await Promise.resolve();
      await new Promise((r) => setTimeout(r, 0));
    });

    rerender();
    second.rerender();
    expect(result.current).toBe(false);
    expect(second.result.current).toBe(false);

    shell.remove();
  });

  it("respects OS prefers-reduced-motion media changes", async () => {
    const { result, rerender } = renderHook(() => useExitsReducedMotion());
    expect(result.current).toBe(false);

    await act(async () => {
      mql.__setMatches(true);
    });
    rerender();
    expect(result.current).toBe(true);

    await act(async () => {
      mql.__setMatches(false);
    });
    rerender();
    expect(result.current).toBe(false);
  });

  it("releases observer and media listener when all consumers unmount", () => {
    const a = renderHook(() => useExitsReducedMotion());
    const b = renderHook(() => useExitsReducedMotion());
    expect(getExitsReducedMotionStoreDiagnostics().subscriberCount).toBe(2);
    expect(getExitsReducedMotionStoreDiagnostics().observerActive).toBe(true);

    a.unmount();
    expect(getExitsReducedMotionStoreDiagnostics().subscriberCount).toBe(1);
    expect(getExitsReducedMotionStoreDiagnostics().observerActive).toBe(true);

    b.unmount();
    const diag = getExitsReducedMotionStoreDiagnostics();
    expect(diag.subscriberCount).toBe(0);
    expect(diag.observerActive).toBe(false);
    expect(diag.mediaListenerActive).toBe(false);
  });

  it("does not notify when snapshot is unchanged", async () => {
    const { result, rerender } = renderHook(() => useExitsReducedMotion());
    expect(result.current).toBe(false);

    const shell = document.createElement("div");
    shell.setAttribute("data-reduced-motion", "false");
    document.body.appendChild(shell);

    const before = getExitsReducedMotionStoreDiagnostics().snapshot;
    await act(async () => {
      // Same value — should not flip snapshot
      shell.setAttribute("data-reduced-motion", "false");
      await new Promise((r) => setTimeout(r, 0));
    });
    rerender();
    expect(getExitsReducedMotionStoreDiagnostics().snapshot).toBe(before);
    expect(result.current).toBe(false);
    shell.remove();
  });
});

describe("Button presets still honor shared reduced-motion", () => {
  beforeEach(() => {
    resetExitsReducedMotionStoreForTests();
    mockMatchMedia(false);
    document.documentElement.removeAttribute("data-reduced-motion");
  });

  afterEach(() => {
    cleanup();
    resetExitsReducedMotionStoreForTests();
  });

  it("keeps all five motion data attributes when motion is allowed", () => {
    const { rerender } = render(<Button motion="none">None</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("data-motion", "none");

    for (const preset of ["press", "ripple", "flip", "shimmer"] as const) {
      rerender(<Button motion={preset}>{preset}</Button>);
      expect(screen.getByRole("button", { name: preset })).toHaveAttribute(
        "data-motion",
        preset,
      );
    }
  });
});
