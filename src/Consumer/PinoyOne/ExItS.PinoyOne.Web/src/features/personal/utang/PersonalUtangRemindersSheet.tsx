import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellPlus, BellRing, Loader2 } from "lucide-react";
import {
  cancelPersonalReminder,
  createRelationshipReminder,
  listRelationshipReminders,
} from "@/api/platform/personal-social-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsDatePicker } from "@/components/exits/date/ExitsDatePicker";
import { ExitsTimePicker } from "@/components/exits/date/ExitsTimePicker";
import {
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/utang/personal-utang-reminders-sheet.css";

export type PersonalUtangRemindersSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  relationshipId: string;
  personName: string;
  canRemindThem: boolean;
};

type ReminderPreset = "hour" | "tomorrow" | null;

function sameTime(a: ExitsTimeValue | null, b: ExitsTimeValue | null) {
  if (!a || !b) return a === b;
  return a.hours === b.hours && a.minutes === b.minutes;
}

function sameDay(a: Date | null, b: Date | null) {
  if (!a || !b) return a === b;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildPreset(kind: "hour" | "tomorrow"): { date: Date; time: ExitsTimeValue } {
  const next = new Date();
  if (kind === "hour") {
    next.setHours(next.getHours() + 1, next.getMinutes(), 0, 0);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(9, 0, 0, 0);
  }
  return {
    date: new Date(next.getFullYear(), next.getMonth(), next.getDate()),
    time: { hours: next.getHours(), minutes: next.getMinutes() },
  };
}

function combineLocalDateTime(date: Date, time: ExitsTimeValue): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.hours,
    time.minutes,
    0,
    0,
  );
}

/**
 * Utang relationship Reminders — FormSheet (mobile) / centered dialog (desktop).
 * Opaque surface · DatePicker + TimePicker · Solid/Soft preset pills · Count list.
 */
export function PersonalUtangRemindersSheet({
  open,
  onOpenChange,
  relationshipId,
  personName,
  canRemindThem,
}: PersonalUtangRemindersSheetProps) {
  const { t } = useI18n();
  const toast = useExitsToast();
  const queryClient = useQueryClient();
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<ExitsTimeValue | null>(null);
  const [preset, setPreset] = useState<ReminderPreset>(null);
  const [error, setError] = useState<string | null>(null);

  const remindersQuery = useQuery({
    queryKey: ["personal", "utang", "reminders", relationshipId],
    queryFn: ({ signal }) => listRelationshipReminders(relationshipId, signal),
    enabled: open,
  });

  const remindNameLabel = t("personal.social.remindName").replace("{name}", personName);

  useEffect(() => {
    if (!open) {
      setDate(null);
      setTime(null);
      setPreset(null);
      setError(null);
    }
  }, [open]);

  const createReminder = useMutation({
    mutationFn: (audience: "Self" | "Counterparty") => {
      if (!date || !time) {
        throw new Error(t("personal.social.reminderDateRequired"));
      }
      return createRelationshipReminder(relationshipId, {
        scheduleType: "OneTime",
        scheduledForUtc: combineLocalDateTime(date, time).toISOString(),
        message: null,
        audience,
      });
    },
    onSuccess: async (_data, audience) => {
      setDate(null);
      setTime(null);
      setPreset(null);
      setError(null);
      await queryClient.invalidateQueries({
        queryKey: ["personal", "utang", "reminders", relationshipId],
      });
      toast.success(
        t("personal.social.addReminder"),
        audience === "Counterparty"
          ? remindNameLabel
          : t("personal.social.reminderHintMe"),
      );
    },
    onError: (err) => {
      const message =
        err instanceof PlatformApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : t("personal.social.reminderFailed");
      setError(message);
      toast.error(t("error.title"), message);
    },
  });

  const cancel = useMutation({
    mutationFn: (id: string) => cancelPersonalReminder(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["personal", "utang", "reminders", relationshipId],
      });
      toast.success(t("personal.social.cancelReminder"));
    },
    onError: (err) => {
      const message =
        err instanceof PlatformApiError ? err.message : t("personal.social.reminderFailed");
      toast.error(t("error.title"), message);
    },
  });

  const busy = createReminder.isPending || cancel.isPending;

  const identityDescription = useMemo(
    () => t("personal.utang.reminderIdentityHint").replace("{name}", personName),
    [personName, t],
  );

  function applyPreset(kind: "hour" | "tomorrow") {
    const next = buildPreset(kind);
    setDate(next.date);
    setTime(next.time);
    setPreset(kind);
    setError(null);
  }

  function onDateChange(next: Date | null) {
    setDate(next);
    setError(null);
    if (!preset) return;
    const expected = buildPreset(preset);
    if (!sameDay(next, expected.date) || !sameTime(time, expected.time)) {
      setPreset(null);
    }
  }

  function onTimeChange(next: ExitsTimeValue | null) {
    setTime(next);
    setError(null);
    if (!preset) return;
    const expected = buildPreset(preset);
    if (!sameDay(date, expected.date) || !sameTime(next, expected.time)) {
      setPreset(null);
    }
  }

  function submitSelf() {
    if (!date || !time) {
      setError(t("personal.social.reminderDateRequired"));
      return;
    }
    createReminder.mutate("Self");
  }

  function close() {
    if (busy) return;
    onOpenChange(false);
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onOpenChange(false);
      }}
      title={t("personal.utang.setReminderTitle")}
      titleLeading={
        <ExitsCardTitleIcon
          icon={BellRing}
          tone="violet"
          data-testid="utang-reminders-dialog-title-icon"
        />
      }
      closeLabel={t("personal.utang.closeRecordDialog")}
      testId="utang-reminders-dialog"
      panelId="utang-reminders-dialog-panel"
      formTestId="utang-reminders-form"
      dismissible={!busy}
      presentation="sheet-mobile-dialog-desktop"
      className="personal-utang-reminders-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        submitSelf();
      }}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            shape="auto"
            size="md"
            className="personal-utang-reminders-sheet__footer-btn"
            disabled={busy}
            data-testid="utang-reminders-cancel"
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant="solid"
            tone="primary"
            shape="auto"
            size="md"
            className="personal-utang-reminders-sheet__footer-btn"
            disabled={busy}
            data-testid="utang-reminders-submit"
          >
            {createReminder.isPending ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : (
              <BellPlus className="size-4 shrink-0" aria-hidden />
            )}
            {t("personal.social.addReminder")}
          </Button>
        </>
      }
    >
      <div
        className="personal-utang-reminders-sheet__fields pb-3"
        data-testid="utang-invite-reminder-panel"
      >
        <div className="personal-utang-reminders-sheet__identity" data-testid="utang-reminders-identity">
          <PersonAvatar name={personName} size="directory" soft />
          <div className="personal-utang-reminders-sheet__identity-copy">
            <p className="personal-utang-reminders-sheet__identity-name">{personName}</p>
            <p className="personal-utang-reminders-sheet__identity-desc">{identityDescription}</p>
          </div>
        </div>

        <div className="personal-utang-reminders-sheet__when-row">
          <ExitsDatePicker
            label={t("personal.utang.reminderDate")}
            value={date}
            onChange={onDateChange}
            size="md"
            nestedInOverlay="auto"
            testId="utang-reminder-date"
          />
          <ExitsTimePicker
            label={t("personal.utang.reminderTime")}
            value={time}
            onChange={onTimeChange}
            size="md"
            hour12
            nestedInOverlay="auto"
            testId="utang-reminder-time"
          />
        </div>

        <div
          className="personal-utang-reminders-sheet__presets"
          role="group"
          aria-label={t("personal.social.reminderWhen")}
        >
          <Button
            type="button"
            variant={preset === "hour" ? "solid" : "soft"}
            tone={preset === "hour" ? "primary" : "neutral"}
            shape="auto"
            size="sm"
            className="personal-utang-reminders-sheet__preset"
            data-testid="utang-reminder-preset-hour"
            data-selected={preset === "hour" ? "true" : "false"}
            onClick={() => applyPreset("hour")}
          >
            {t("personal.social.reminderInOneHour")}
          </Button>
          <Button
            type="button"
            variant={preset === "tomorrow" ? "solid" : "soft"}
            tone={preset === "tomorrow" ? "primary" : "neutral"}
            shape="auto"
            size="sm"
            className="personal-utang-reminders-sheet__preset"
            data-testid="utang-reminder-preset-tomorrow"
            data-selected={preset === "tomorrow" ? "true" : "false"}
            onClick={() => applyPreset("tomorrow")}
          >
            {t("personal.social.reminderTomorrow")}
          </Button>
        </div>

        <Notice tone="info" testId="utang-reminders-privacy-notice">
          {t("personal.utang.reminderOnlyYou")}
        </Notice>

        {canRemindThem ? (
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            shape="auto"
            size="md"
            className="personal-utang-reminders-sheet__them"
            disabled={busy}
            data-testid="utang-reminder-them"
            onClick={() => {
              if (!date || !time) {
                setError(t("personal.social.reminderDateRequired"));
                return;
              }
              setError(null);
              createReminder.mutate("Counterparty");
            }}
          >
            <BellRing className="size-4 shrink-0" aria-hidden />
            {remindNameLabel}
          </Button>
        ) : null}

        {error ? (
          <Notice tone="danger" testId="utang-reminders-error">
            {error}
          </Notice>
        ) : null}

        {remindersQuery.data?.length ? (
          <ul className="personal-utang-reminders-sheet__list" data-testid="utang-reminders-list">
            {remindersQuery.data.map((reminder) => (
              <li key={reminder.id}>
                <div className="personal-utang-reminders-sheet__card">
                  <div className="min-w-0">
                    <p className="personal-utang-reminders-sheet__card-title">
                      {reminder.audience === "Counterparty"
                        ? remindNameLabel
                        : reminder.audience === "Self"
                          ? t("personal.social.remindMe")
                          : reminder.scheduleType}
                    </p>
                    <p className="personal-utang-reminders-sheet__card-meta">
                      {new Date(reminder.scheduledForUtc).toLocaleString()} · {reminder.status}
                    </p>
                  </div>
                  {reminder.status === "Scheduled" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      tone="danger"
                      shape="auto"
                      size="sm"
                      disabled={busy}
                      data-testid={`utang-reminder-cancel-${reminder.id}`}
                      onClick={() => cancel.mutate(reminder.id)}
                    >
                      {t("personal.social.cancelReminder")}
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </ExitsFormSheet>
  );
}
