import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import {
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
} from "@/api/platform/personal-people-client";
import type { QuickDuePreset } from "@/api/platform/personal-todo-client";
import { quickDueLocalDateTime } from "@/api/platform/personal-todo-client";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { ExitsDateTimePicker } from "@/components/exits/date/ExitsDateTimePicker";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { Notice } from "@/components/exits/Notice";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Textarea } from "@/components/shadcn/textarea";
import {
  TODO_PRIORITIES,
  TODO_RELATED_TYPES,
  type TodoFormState,
} from "@/features/personal/todo/personal-todo-form";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import "@/features/personal/todo/personal-todo-form-fields.css";

function priorityLabelKey(priority: string): MessageKey {
  switch (priority) {
    case "Low":
      return "personal.todo.priorityLow";
    case "Normal":
      return "personal.todo.priorityNormal";
    case "High":
      return "personal.todo.priorityHigh";
    default:
      return "personal.todo.priorityNone";
  }
}

const QUICK_DUE_PRESETS: { id: QuickDuePreset; labelKey: MessageKey }[] = [
  { id: "today", labelKey: "personal.todo.quickDueToday" },
  { id: "tomorrow", labelKey: "personal.todo.quickDueTomorrow" },
  { id: "nextWeek", labelKey: "personal.todo.quickDueNextWeek" },
  { id: "none", labelKey: "personal.todo.quickDueNone" },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** datetime-local → Date (local wall clock). */
export function localDateTimeToDate(local: string): Date | null {
  const trimmed = local.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    0,
    0,
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Date → datetime-local (local wall clock). */
export function dateToLocalDateTimeInput(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function TodoRelatedEntityPicker({
  form,
  setForm,
  idPrefix,
}: {
  form: TodoFormState;
  setForm: (next: TodoFormState) => void;
  idPrefix: string;
}) {
  const { t } = useI18n();
  const online = useBrowserOnline();

  const contactsQuery = useQuery({
    queryKey: ["personal", "people", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online && form.relatedEntityType === "PersonalContact",
  });

  const utangQuery = useQuery({
    queryKey: ["personal", "todo", "related-utang"],
    queryFn: async ({ signal }) => {
      const [lent, borrowed] = await Promise.all([
        listLentRelationships(signal),
        listBorrowedRelationships(signal),
      ]);
      return [...lent, ...borrowed];
    },
    enabled: online && form.relatedEntityType === "PersonalUtangRelationship",
  });

  const pickerOptions = useMemo(() => {
    if (form.relatedEntityType === "PersonalContact") {
      return (contactsQuery.data ?? []).map((contact) => ({
        value: contact.id,
        label: contact.displayName,
      }));
    }
    if (form.relatedEntityType === "PersonalUtangRelationship") {
      return (utangQuery.data ?? []).map((relationship) => ({
        value: relationship.id,
        label: `${relationship.perspective} · ${relationship.currencyCode} ${relationship.currentBalance}`,
      }));
    }
    return [];
  }, [contactsQuery.data, form.relatedEntityType, utangQuery.data]);

  if (!form.relatedEntityType) {
    return null;
  }

  const usePicker =
    online &&
    (form.relatedEntityType === "PersonalContact" ||
      form.relatedEntityType === "PersonalUtangRelationship") &&
    pickerOptions.length > 0;

  if (usePicker) {
    const pickId = `${idPrefix}-related-pick`;
    return (
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={pickId}>{t("personal.todo.relatedPick")}</Label>
        <ExitsSelect
          id={pickId}
          value={form.relatedEntityId}
          options={[
            { value: "", label: t("personal.todo.relatedPickPlaceholder") },
            ...pickerOptions,
          ]}
          onChange={(relatedEntityId) => setForm({ ...form, relatedEntityId })}
          testId={pickId}
          aria-label={t("personal.todo.relatedPick")}
        />
      </div>
    );
  }

  const relatedId = `${idPrefix}-related-id`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={relatedId}>{t("personal.todo.relatedId")}</Label>
      <Input
        id={relatedId}
        data-testid={relatedId}
        value={form.relatedEntityId}
        placeholder="00000000-0000-0000-0000-000000000000"
        onChange={(event) => setForm({ ...form, relatedEntityId: event.target.value })}
      />
      {!online &&
      form.relatedEntityType !== "CustomerOrder" &&
      form.relatedEntityType !== "Organization" ? (
        <span className="text-[length:var(--exits-text-xs)] text-muted-foreground">
          {t("personal.todo.relatedPickerOfflineHint")}
        </span>
      ) : null}
    </div>
  );
}

export function TodoQuickDueChips({
  activeDueLocal,
  onSelect,
  testIdPrefix,
}: {
  activeDueLocal: string;
  onSelect: (dueAtLocal: string) => void;
  testIdPrefix: string;
}) {
  const { t } = useI18n();

  return (
    <div className="personal-todo-quick-due" data-testid={`${testIdPrefix}-quick-due`}>
      <span className="personal-todo-quick-due__label">{t("personal.todo.quickDueLabel")}</span>
      <div className="personal-todo-quick-due__chips">
        {QUICK_DUE_PRESETS.map((preset) => {
          const value = quickDueLocalDateTime(preset.id);
          const active = preset.id === "none" ? !activeDueLocal : activeDueLocal === value;
          return (
            <Button
              key={preset.id}
              type="button"
              variant={active ? "solid" : "outline"}
              tone={active ? "primary" : "neutral"}
              size="sm"
              shape="auto"
              className="personal-todo-quick-due__chip"
              data-testid={`${testIdPrefix}-quick-due-${preset.id}`}
              onClick={() => onSelect(value)}
            >
              {t(preset.labelKey)}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function TodoFormFields({
  form,
  setForm,
  idPrefix,
  titleAutoFocus = false,
  showAdvanced = true,
  includeTitle = true,
}: {
  form: TodoFormState;
  setForm: (next: TodoFormState) => void;
  idPrefix: string;
  titleAutoFocus?: boolean;
  showAdvanced?: boolean;
  includeTitle?: boolean;
}) {
  const { t } = useI18n();
  const online = useBrowserOnline();

  const priorityOptions = useMemo(
    () =>
      TODO_PRIORITIES.map((priority) => ({
        value: priority,
        label: t(priorityLabelKey(priority)),
      })),
    [t],
  );

  const relatedTypeOptions = useMemo(
    () =>
      TODO_RELATED_TYPES.map((option) => ({
        value: option.value,
        label: t(option.labelKey),
      })),
    [t],
  );

  const titleId = `${idPrefix}-title`;
  const notesId = `${idPrefix}-notes`;
  const priorityId = `${idPrefix}-priority`;
  const relatedTypeId = `${idPrefix}-related-type`;

  return (
    <div className="personal-todo-form-fields flex min-w-0 flex-col gap-3">
      {includeTitle ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={titleId} required>
            {t("personal.todo.titleField")}
          </Label>
          <Input
            id={titleId}
            data-testid={titleId}
            value={form.title}
            required
            aria-required
            autoFocus={titleAutoFocus}
            {...(titleAutoFocus ? { "data-exits-modal-autofocus": "true" as const } : {})}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
        </div>
      ) : null}

      {showAdvanced ? (
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={notesId}>{t("personal.todo.notes")}</Label>
            <Textarea
              id={notesId}
              data-testid={notesId}
              shape="soft"
              value={form.notes}
              size="md"
              className="min-h-16"
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
          </div>

          <TodoQuickDueChips
            activeDueLocal={form.dueAtLocal}
            testIdPrefix={idPrefix}
            onSelect={(dueAtLocal) => setForm({ ...form, dueAtLocal })}
          />

          <div className="personal-todo-form__datetime-row">
            <ExitsDateTimePicker
              label={t("personal.todo.dueAt")}
              value={localDateTimeToDate(form.dueAtLocal)}
              onChange={(next) =>
                setForm({ ...form, dueAtLocal: dateToLocalDateTimeInput(next) })
              }
              testId={`${idPrefix}-due`}
              clearable
            />
            <div className="personal-todo-form__reminder flex min-w-0 flex-col gap-1">
              <ExitsDateTimePicker
                label={t("personal.todo.reminderAt")}
                value={localDateTimeToDate(form.reminderAtLocal)}
                onChange={(next) =>
                  setForm({ ...form, reminderAtLocal: dateToLocalDateTimeInput(next) })
                }
                testId={`${idPrefix}-reminder`}
                clearable
              />
              {form.reminderAtLocal ? (
                online ? (
                  <span className="text-xs text-muted-foreground">
                    {t("personal.todo.reminderServerHint")}
                  </span>
                ) : (
                  <Notice
                    tone="warning"
                    testId={`${idPrefix}-reminder-offline`}
                  >
                    {t("offline.todoNoReminders")}
                  </Notice>
                )
              ) : null}
            </div>
          </div>

          <div className="personal-todo-form__select-row">
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={priorityId}>{t("personal.todo.priority")}</Label>
              <ExitsSelect
                id={priorityId}
                value={form.priority}
                options={priorityOptions}
                onChange={(priority) => setForm({ ...form, priority })}
                testId={priorityId}
                aria-label={t("personal.todo.priority")}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={relatedTypeId}>{t("personal.todo.relatedType")}</Label>
              <ExitsSelect
                id={relatedTypeId}
                value={form.relatedEntityType}
                options={relatedTypeOptions}
                onChange={(relatedEntityType) =>
                  setForm({
                    ...form,
                    relatedEntityType,
                    relatedEntityId: relatedEntityType ? form.relatedEntityId : "",
                  })
                }
                testId={relatedTypeId}
                aria-label={t("personal.todo.relatedType")}
              />
            </div>
          </div>

          <TodoRelatedEntityPicker form={form} setForm={setForm} idPrefix={idPrefix} />
        </>
      ) : null}
    </div>
  );
}

export function TodoRelatedEntityLink({
  relatedEntityType,
  relatedEntityId,
  label,
}: {
  relatedEntityType: string | null | undefined;
  relatedEntityId: string | null | undefined;
  label: string;
}) {
  const { t } = useI18n();
  if (!relatedEntityType || !relatedEntityId) {
    return null;
  }

  const href =
    relatedEntityType === "PersonalContact"
      ? `/personal/people/${relatedEntityId}`
      : relatedEntityType === "PersonalUtangRelationship"
        ? `/personal/utang/relationships/${relatedEntityId}`
        : null;

  return (
    <p className="m-0 text-sm text-muted-foreground">
      {t("personal.todo.relatedLinkLabel")}:{" "}
      {href ? (
        <Link className="font-semibold text-primary no-underline" to={href}>
          {label}
        </Link>
      ) : (
        <span>
          {relatedEntityType} · {relatedEntityId}
        </span>
      )}
    </p>
  );
}
