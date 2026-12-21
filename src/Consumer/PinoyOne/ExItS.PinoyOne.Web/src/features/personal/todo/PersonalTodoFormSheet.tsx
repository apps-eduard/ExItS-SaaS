"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import {
  createPersonalTodo,
  isTodoConcurrencyConflict,
  updatePersonalTodo,
  type PersonalTodoDto,
} from "@/api/platform/personal-todo-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { Notice } from "@/components/exits/Notice";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { TodoFormFields } from "@/features/personal/todo/TodoFormFields";
import {
  applyTodoDeepLinkPrefill,
  emptyTodoForm,
  todoFormFromDto,
  todoFormToRequestBody,
  type TodoFormState,
} from "@/features/personal/todo/personal-todo-form";
import "@/features/personal/todo/personal-todo-form-sheet.css";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";

const footerBtnClass = "personal-todo-form-sheet__footer-btn w-full min-w-0";

export type PersonalTodoFormSheetMode = "create" | "edit";

export type PersonalTodoFormSheetProps = {
  open: boolean;
  mode: PersonalTodoFormSheetMode;
  /** Required when mode is edit. */
  todo?: PersonalTodoDto | null;
  /** Create-only related-entity deep link. */
  createPrefill?: { relatedType: string | null; relatedId: string | null } | null;
  onOpenChange: (open: boolean) => void;
  /** Fired after successful create/update (list/detail can refresh locally). */
  onSaved?: (todo: PersonalTodoDto) => void;
  testId?: string;
};

function mutationErrorMessage(error: unknown, t: (key: MessageKey) => string): string {
  if (isTodoConcurrencyConflict(error)) return t("personal.todo.concurrencyConflict");
  if (error instanceof PlatformApiError) return error.message;
  return t("personal.todo.genericError");
}

/**
 * Shared Create / Edit to-do Form Sheet — floating mobile · centered desktop.
 * Uses Field Foundation fields via TodoFormFields.
 */
export function PersonalTodoFormSheet({
  open,
  mode,
  todo = null,
  createPrefill = null,
  onOpenChange,
  onSaved,
  testId,
}: PersonalTodoFormSheetProps) {
  const { t } = useI18n();
  const toast = useExitsToast();
  const online = useBrowserOnline();
  const queryClient = useQueryClient();
  const cancelProps = buttonPropsFromActionPreset("cancel");
  const saveProps = buttonPropsFromActionPreset(mode === "create" ? "add" : "save");

  const resolvedTestId =
    testId ?? (mode === "create" ? "todo-create-sheet" : "todo-edit-sheet");
  const idPrefix = mode === "create" ? "todo-create" : "todo-edit";

  const [form, setForm] = useState<TodoFormState>(emptyTodoForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [conflictBanner, setConflictBanner] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    setFormError(null);
    setConflictBanner(false);
    if (mode === "edit" && todo) {
      setForm(todoFormFromDto(todo));
      return;
    }
    let next = emptyTodoForm();
    if (createPrefill) {
      next = applyTodoDeepLinkPrefill(
        next,
        createPrefill.relatedType,
        createPrefill.relatedId,
      );
    }
    setForm(next);
  }, [open, mode, todo, createPrefill]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const outer = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(`${idPrefix}-title`)?.focus();
      });
    });
    return () => window.cancelAnimationFrame(outer);
  }, [open, idPrefix]);

  const saveMutation = useMutation({
    mutationFn: async (next: TodoFormState) => {
      if (!online) {
        throw new Error("online-required");
      }
      if (mode === "edit") {
        if (!todo) {
          throw new Error("missing-todo");
        }
        return updatePersonalTodo(todo.id, {
          ...todoFormToRequestBody(next),
          expectedVersion: todo.version,
        });
      }
      return createPersonalTodo(todoFormToRequestBody(next));
    },
    onSuccess: async (saved) => {
      setConflictBanner(false);
      queryClient.setQueryData(["personal", "todos", saved.id], saved);
      queryClient.setQueryData<PersonalTodoDto[]>(["personal", "todos"], (previous) => {
        if (!previous) {
          return [saved];
        }
        if (mode === "create") {
          return [saved, ...previous.filter((row) => row.id !== saved.id)];
        }
        return previous.map((row) => (row.id === saved.id ? saved : row));
      });
      await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
      onSaved?.(saved);
      onOpenChange(false);
      if (mode === "create") {
        toast.success(
          t("personal.todo.createSuccess"),
          t("personal.todo.createSuccessBody"),
        );
      } else {
        toast.success(
          t("personal.todo.saveSuccess"),
          t("personal.todo.saveSuccessBody"),
        );
      }
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "online-required") {
        setFormError(t("offline.requiredPersonalTodo"));
        return;
      }
      if (isTodoConcurrencyConflict(error)) {
        setConflictBanner(true);
      }
      setFormError(mutationErrorMessage(error, t));
    },
  });

  const busy = saveMutation.isPending;

  function close() {
    if (!busy) {
      onOpenChange(false);
    }
  }

  const title =
    mode === "create" ? t("personal.todo.createTitle") : t("personal.todo.editTitle");
  const submitLabel =
    mode === "create" ? t("personal.todo.add") : t("personal.todo.save");

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          close();
        }
      }}
      title={title}
      closeLabel={t("people.add.cancel")}
      testId={resolvedTestId}
      panelId={`${resolvedTestId}-panel`}
      formTestId={mode === "create" ? "todo-create-form" : "todo-edit-form"}
      dismissible={!busy}
      presentation="sheet-mobile-dialog-desktop"
      className="personal-todo-form-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.title.trim()) {
          setFormError(t("personal.todo.titleRequired"));
          return;
        }
        saveMutation.mutate(form);
      }}
      footer={
        <>
          <Button
            type="button"
            variant={cancelProps?.variant ?? "outline"}
            tone={cancelProps?.tone ?? "neutral"}
            motion={cancelProps?.motion}
            size="md"
            shape="auto"
            className={footerBtnClass}
            disabled={busy}
            data-testid={mode === "create" ? "todo-create-cancel" : "todo-edit-cancel"}
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant={saveProps?.variant ?? "solid"}
            tone={saveProps?.tone ?? "primary"}
            motion={saveProps?.motion}
            size="md"
            shape="auto"
            className={footerBtnClass}
            disabled={busy || !online || !form.title.trim()}
            data-testid={mode === "create" ? "todo-create-submit" : "todo-edit-save"}
          >
            {busy ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : null}
            {submitLabel}
          </Button>
        </>
      }
    >
      <div className="personal-todo-form-sheet__fields pb-3">
        {conflictBanner ? (
          <Notice tone="warning" testId={`${resolvedTestId}-conflict`}>
            {t("personal.todo.concurrencyConflictDetail")}
          </Notice>
        ) : null}
        {formError ? (
          <Notice
            tone="danger"
            testId={mode === "create" ? "todo-create-error" : "todo-edit-error"}
          >
            {formError}
          </Notice>
        ) : null}
        {!online ? (
          <Notice tone="warning" testId={`${resolvedTestId}-offline`}>
            {t("offline.requiredPersonalTodo")}
          </Notice>
        ) : null}
        <TodoFormFields
          form={form}
          setForm={setForm}
          idPrefix={idPrefix}
          titleAutoFocus
          showAdvanced
          includeTitle
        />
      </div>
    </ExitsFormSheet>
  );
}
