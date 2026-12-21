import { describe, expect, it, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { TODO_STATUS_UNDO_MS, usePersonalTodoStatusUndo } from "./usePersonalTodoStatusUndo";

const showMock = vi.fn();
const errorMock = vi.fn();

vi.mock("@/components/exits/ToastProvider", () => ({
  useExitsToast: () => ({
    show: showMock,
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: errorMock,
  }),
}));

vi.mock("@/i18n/I18nProvider", () => ({
  useI18n: () => ({
    t: (key: string) => key,
  }),
}));

describe("usePersonalTodoStatusUndo", () => {
  it("blocks duplicate in-flight attempts and bumps generation", () => {
    const { result } = renderHook(() => usePersonalTodoStatusUndo());

    let first: number | null = null;
    let second: number | null = null;
    act(() => {
      first = result.current.beginStatusAttempt("todo-1");
      second = result.current.beginStatusAttempt("todo-1");
    });

    expect(first).toBe(1);
    expect(second).toBeNull();
    expect(result.current.isStatusPending("todo-1")).toBe(true);

    act(() => {
      result.current.endStatusAttempt("todo-1");
    });
    expect(result.current.isStatusPending("todo-1")).toBe(false);

    let third: number | null = null;
    act(() => {
      third = result.current.beginStatusAttempt("todo-1");
    });
    expect(third).toBe(2);
    expect(result.current.isCurrentAttempt("todo-1", 1)).toBe(false);
    expect(result.current.isCurrentAttempt("todo-1", 2)).toBe(true);
  });

  it("shows Undo toast only for the current generation", () => {
    showMock.mockClear();
    const { result } = renderHook(() => usePersonalTodoStatusUndo());
    const afterTodo = {
      id: "todo-1",
      version: 2,
      status: "Completed",
    } as never;
    const onUndo = vi.fn();

    act(() => {
      const gen = result.current.beginStatusAttempt("todo-1");
      result.current.endStatusAttempt("todo-1");
      const newer = result.current.beginStatusAttempt("todo-1");
      result.current.showStatusSuccessToast({
        todoId: "todo-1",
        generation: gen!,
        completed: true,
        afterTodo,
        onUndo,
      });
      expect(showMock).not.toHaveBeenCalled();
      result.current.showStatusSuccessToast({
        todoId: "todo-1",
        generation: newer!,
        completed: true,
        afterTodo,
        onUndo,
      });
    });

    expect(showMock).toHaveBeenCalledTimes(1);
    const payload = showMock.mock.calls[0][0];
    expect(payload.title).toBe("personal.todo.completedToast");
    expect(payload.durationMs).toBe(TODO_STATUS_UNDO_MS);
    expect(payload.action.label).toBe("personal.todo.undo");
  });
});
