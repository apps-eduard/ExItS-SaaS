import { formatDueLabel } from "@/api/platform/personal-utang-client";
import { StatusChip } from "@/components/exits/StatusChip";
import { resolveUtangListRecordDate } from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { CalendarDays } from "lucide-react";

type DueKind = "none" | "overdue" | "dueSoon" | "upcoming";

function dueLabelForKind(kind: Exclude<DueKind, "none">, t: ReturnType<typeof useI18n>["t"]) {
  if (kind === "overdue") return t("personal.utang.dueOverdue");
  if (kind === "dueSoon") return t("personal.utang.dueSoon");
  return t("personal.utang.dueUpcoming");
}

/** Utang list record opened date — e.g. 19 Nov 2026 (en-GB). */
export function formatUtangRecordDate(iso: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const date = dateOnly ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDueDateText(iso: string, style: "locale" | "short"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  if (style === "short") {
    // e.g. "21 Oct"
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }
  return date.toLocaleDateString();
}

/** Account Details hero — transaction or created date + optional due on one row. */
export function UtangAccountHeroMeta({
  transactionDate,
  createdAtUtc,
  dueDateUtc,
  testId = "utang-detail-hero-meta",
}: {
  transactionDate?: string | null;
  createdAtUtc?: string | null;
  dueDateUtc?: string | null;
  testId?: string;
}) {
  const { t } = useI18n();
  const { listRecordDate, listRecordDateKind } = resolveUtangListRecordDate({
    transactionDate,
    createdAtUtc,
  });
  const due = formatDueLabel(dueDateUtc);
  const recordFormatted =
    listRecordDate && listRecordDateKind
      ? formatUtangRecordDate(listRecordDate)
      : "";
  const recordLabel =
    listRecordDate && listRecordDateKind === "created" && recordFormatted
      ? `${t("personal.utang.recordDateCreated")} ${recordFormatted}`
      : listRecordDate && listRecordDateKind === "transaction" && recordFormatted
        ? `${t("personal.utang.recordDateTransaction")} · ${recordFormatted}`
        : null;

  let dueLabel: string | null = null;
  if (due.kind !== "none" && due.iso) {
    const duePrefix = dueLabelForKind(due.kind, t);
    const dueDateText = formatDueDateText(due.iso, "short");
    if (dueDateText) {
      dueLabel = `${duePrefix} · ${dueDateText}`;
    }
  }

  if (!recordLabel && !dueLabel) {
    return null;
  }

  return (
    <p className="utang-account-details__hero-meta" data-testid={testId}>
      {recordLabel ? (
        <span
          className="utang-account-details__hero-meta-record"
          data-date-kind={listRecordDateKind ?? "none"}
        >
          <CalendarDays className="utang-account-details__hero-meta-icon" aria-hidden />
          <time dateTime={listRecordDate ?? undefined}>{recordLabel}</time>
        </span>
      ) : null}
      {recordLabel && dueLabel ? (
        <span className="utang-account-details__hero-meta-sep" aria-hidden>
          ·
        </span>
      ) : null}
      {dueLabel ? (
        <span
          className={cn(
            "utang-account-details__hero-meta-due",
            due.kind === "overdue" && "utang-account-details__hero-meta-due--overdue",
          )}
          data-testid="utang-detail-due"
        >
          {dueLabel}
        </span>
      ) : null}
    </p>
  );
}

export function UtangDueCaption({
  dueDateUtc,
  dueKind,
  className,
  testId,
  dateStyle = "locale",
}: {
  dueDateUtc: string | null | undefined;
  dueKind?: DueKind;
  className?: string;
  testId?: string;
  /** `short` → "21 Oct" (Premium Utang list). */
  dateStyle?: "locale" | "short";
}) {
  const { t } = useI18n();
  const due = dueKind
    ? { kind: dueKind, iso: dueDateUtc ?? null }
    : formatDueLabel(dueDateUtc);
  if (due.kind === "none" || !due.iso) return null;

  const label = dueLabelForKind(due.kind, t);
  const dueDateText = formatDueDateText(due.iso, dateStyle);
  if (!dueDateText) return null;

  return (
    <span
      className={cn(
        "whitespace-nowrap text-[length:var(--exits-text-xs)] leading-none",
        due.kind === "overdue" || due.kind === "dueSoon"
          ? "font-medium text-[var(--exits-warning)]"
          : "text-muted",
        className,
      )}
      data-testid={testId}
    >
      {`${label} · ${dueDateText}`}
    </span>
  );
}

export function UtangDirectionTags({
  direction,
  shared,
  linkTestId,
}: {
  direction: "lent" | "owe";
  shared: boolean;
  linkTestId?: string;
}) {
  const { t } = useI18n();
  const owesYou = direction === "lent";

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      <StatusChip
        tone={owesYou ? "success" : "warning"}
        appearance="emphasis"
        shape="square"
      >
        {owesYou ? t("personal.utang.owesYou") : t("personal.utang.youOwe")}
      </StatusChip>
      <span className="text-muted" aria-hidden="true">·</span>
      <StatusChip
        tone={shared ? "success" : "info"}
        appearance="emphasis"
        shape="square"
        data-testid={linkTestId}
      >
        {shared ? t("people.status.connected") : t("people.localContact")}
      </StatusChip>
    </span>
  );
}
