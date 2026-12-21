import { useCallback, useRef } from "react";
import type { PersonalTodoDto } from "@/api/platform/personal-todo-client";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { useI18n } from "@/i18n/I18nProvider";

/** Undo window for complete / reopen toasts. */
export const TODO_STATUS_UNDO_MS = 5000;

/**
 * Race-safe To-do complete/reopen Undo helpers.
 * Generation tokens ensure Undo targets the correct attempt and cannot
 * overwrite a newer status change for the same task.
 */
export function usePersonalTodoStatusUndo() {
  const toast = useExitsToast();
  const { t } = useI18n();
  const generationByTodoId = useRef(new Map<string, number>());
  const pendingTodoIds = useRef(new Set<string>());

  const isStatusPending = useCallback((todoId: string): boolean => {
    return pendingTodoIds.current.has(todoId);
  }, []);

  /**
   * Claim in-flight slot + bump generation. Returns null when a request
   * for this task is already in flight (blocks rapid duplicate toggles).
   */
  const beginStatusAttempt = useCallback((todoId: string): number | null => {
    if (pendingTodoIds.current.has(todoId)) {
      return null;
    }
    pendingTodoIds.current.add(todoId);
    const next = (generationByTodoId.current.get(todoId) ?? 0) + 1;
    generationByTodoId.current.set(todoId, next);
    return next;
  }, []);

  const endStatusAttempt = useCallback((todoId: string) => {
    pendingTodoIds.current.delete(todoId);
  }, []);

  const isCurrentAttempt = useCallback((todoId: string, generation: number): boolean => {
    return generationByTodoId.current.get(todoId) === generation;
  }, []);

  const showStatusSuccessToast = useCallback(
    (options: {
      todoId: string;
      generation: number;
      /** True when the confirmed API action was complete. */
      completed: boolean;
      /** Post-API todo (includes new version) for Undo. */
      afterTodo: PersonalTodoDto;
      onUndo: (afterTodo: PersonalTodoDto) => void;
    }) => {
      if (!isCurrentAttempt(options.todoId, options.generation)) {
        return;
      }

      toast.show({
        title: options.completed
          ? t("personal.todo.completedToast")
          : t("personal.todo.reopenedToast"),
        tone: "success",
        durationMs: TODO_STATUS_UNDO_MS,
        action: {
          label: t("personal.todo.undo"),
          onClick: () => {
            if (!isCurrentAttempt(options.todoId, options.generation)) {
              return;
            }
            options.onUndo(options.afterTodo);
          },
        },
      });
    },
    [isCurrentAttempt, t, toast],
  );

  const showStatusErrorToast = useCallback(
    (message?: string) => {
      toast.error(
        t("personal.todo.statusUpdateFailed"),
        message && message.length > 0 ? message : undefined,
      );
    },
    [t, toast],
  );

  return {
    isStatusPending,
    beginStatusAttempt,
    endStatusAttempt,
    isCurrentAttempt,
    showStatusSuccessToast,
    showStatusErrorToast,
  };
}
