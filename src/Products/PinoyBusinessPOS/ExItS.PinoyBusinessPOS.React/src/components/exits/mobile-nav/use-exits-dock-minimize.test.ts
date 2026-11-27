import { act, renderHook } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { useExitsDockMinimize } from "@/components/exits/mobile-nav/use-exits-dock-minimize";

function makeScrollEl(scrollTop = 0) {
  const el = document.createElement("div");
  Object.defineProperty(el, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (v: number) => {
      scrollTop = v;
    },
  });
  return {
    el,
    setTop(next: number) {
      scrollTop = next;
      el.dispatchEvent(new Event("scroll"));
    },
  };
}

describe("useExitsDockMinimize", () => {
  it("stays expanded until ~24px cumulative downward scroll", () => {
    const { el, setTop } = makeScrollEl(0);
    const ref = createRef<HTMLElement | null>();
    ref.current = el;
    const { result } = renderHook(() => useExitsDockMinimize(ref, { enabled: true }));

    expect(result.current).toBe(false);
    act(() => setTop(10));
    expect(result.current).toBe(false);
    act(() => setTop(20));
    expect(result.current).toBe(false);
    act(() => setTop(30));
    expect(result.current).toBe(true);
  });

  it("expands on upward scroll past threshold and at top", () => {
    const { el, setTop } = makeScrollEl(0);
    const ref = createRef<HTMLElement | null>();
    ref.current = el;
    const { result } = renderHook(() => useExitsDockMinimize(ref, { enabled: true }));

    act(() => setTop(40));
    expect(result.current).toBe(true);
    act(() => setTop(10)); // 30px upward ≥ 24px threshold
    expect(result.current).toBe(false);
    act(() => setTop(50));
    expect(result.current).toBe(true);
    act(() => setTop(0));
    expect(result.current).toBe(false);
  });

  it("expands when expandKey changes", () => {
    const { el, setTop } = makeScrollEl(0);
    const ref = createRef<HTMLElement | null>();
    ref.current = el;
    const { result, rerender } = renderHook(
      ({ key }) => useExitsDockMinimize(ref, { enabled: true, expandKey: key }),
      { initialProps: { key: "home" } },
    );

    act(() => setTop(40));
    expect(result.current).toBe(true);
    rerender({ key: "utang" });
    expect(result.current).toBe(false);
  });
});
