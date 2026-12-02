import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EXITS_TODO_FEEDBACK_MS } from "@/components/exits/todo/exits-todo-motion";
import { useExitsTodoPresentation } from "@/components/exits/todo/useExitsTodoPresentation";

describe("useExitsTodoPresentation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("holds completed rows until feedback then marks departing", () => {
    const { result } = renderHook(() => useExitsTodoPresentation());
    const todo = { id: "a", title: "Pay Ana" };

    act(() => {
      result.current.beginComplete("a", { willLeaveList: true, snapshot: todo });
    });

    expect(result.current.visualCompleted("a", false)).toBe(true);
    expect(result.current.isHeld("a")).toBe(true);
    expect(result.current.mergeVisible([], [todo])).toEqual([todo]);

    act(() => {
      vi.advanceTimersByTime(EXITS_TODO_FEEDBACK_MS);
    });

    expect(result.current.isDeparting("a")).toBe(true);
    expect(result.current.mergeVisible([], [todo])).toEqual([]);
  });

  it("optimistic undo cancels depart and reverses checked", () => {
    const { result } = renderHook(() => useExitsTodoPresentation());
    const todo = { id: "b", title: "Call Ben" };

    act(() => {
      result.current.beginComplete("b", { willLeaveList: true, snapshot: todo });
    });
    act(() => {
      result.current.beginReopen("b", { willLeaveList: false, snapshot: todo });
    });

    expect(result.current.visualCompleted("b", true)).toBe(false);
    expect(result.current.isDeparting("b")).toBe(false);

    act(() => {
      vi.advanceTimersByTime(EXITS_TODO_FEEDBACK_MS + 50);
    });

    expect(result.current.isDeparting("b")).toBe(false);
  });

  it("rollback clears presentation on failed mutation", () => {
    const { result } = renderHook(() => useExitsTodoPresentation());

    act(() => {
      result.current.beginComplete("c", { willLeaveList: true });
    });
    act(() => {
      result.current.rollback("c", false);
    });

    expect(result.current.visualCompleted("c", false)).toBe(false);
    expect(result.current.isHeld("c")).toBe(false);
  });
});
