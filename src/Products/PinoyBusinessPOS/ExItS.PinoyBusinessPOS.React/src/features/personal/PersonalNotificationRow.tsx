import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { PersonalInAppNotificationDto } from "@/api/platform/personal-types";
import {
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
} from "@/components/exits/ExitsCleanList";
import { StatusChip } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { formatShortDate } from "@/features/personal/people-status";
import {
  formatNotificationReference,
  resolveNotificationVisual,
} from "@/features/personal/notification-visual";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

export type PersonalNotificationRowProps = {
  item: PersonalInAppNotificationDto;
  title: string;
  preview: string;
  /** When true, row navigates / shows chevron. */
  navigable?: boolean;
  onActivate: () => void;
  /** Soft Neutral badge — resolved/archive status (not the same as read). */
  resolvedLabel?: string | null;
  /** Inline mark-read for unread items without a deep link. */
  markReadAction?: {
    pending: boolean;
    onMarkRead: () => void;
  } | null;
  testId?: string;
  className?: string;
  trailingExtra?: ReactNode;
};

/**
 * Shared notification row — active panel and archived Clean List.
 * Unread (primary dot) ≠ resolved (Soft Neutral badge).
 */
export function PersonalNotificationRow({
  item,
  title,
  preview,
  navigable = false,
  onActivate,
  resolvedLabel = null,
  markReadAction = null,
  testId,
  className,
  trailingExtra,
}: PersonalNotificationRowProps) {
  const { t } = useI18n();
  const unread = !item.isRead;
  const visual = resolveNotificationVisual(item.relatedType, {
    title: item.title,
    preview: item.preview,
  });
  const Icon = visual.icon;
  const reference = formatNotificationReference(item.relatedId);
  const showMarkRead = Boolean(markReadAction && unread && !navigable);

  return (
    <ExitsCleanListRow
      interactive
      onClick={onActivate}
      data-testid={testId}
      className={cn(
        "personal-notification-row",
        unread && "personal-notification-row--unread",
        className,
      )}
    >
      <span
        className="personal-notification-row__icon"
        data-accent={visual.accent}
        aria-hidden
      >
        <Icon strokeWidth={2.35} />
      </span>
      <ExitsCleanListRowMain
        className="personal-notification-row__main"
        title={
          <span className="personal-notification-row__title-line">
            <span className="personal-notification-row__title">{title}</span>
            {unread ? (
              <span
                className="personal-notification-row__unread-dot"
                title={t("notifications.unread")}
                aria-label={t("notifications.unread")}
              />
            ) : null}
          </span>
        }
        meta={
          <div className="personal-notification-row__lines">
            {reference ? (
              <span className="personal-notification-row__reference">{reference}</span>
            ) : null}
            {preview ? (
              <span className="personal-notification-row__preview">{preview}</span>
            ) : null}
            <span className="personal-notification-row__meta">
              <span>{formatShortDate(item.createdAtUtc)}</span>
              {resolvedLabel ? (
                <StatusChip
                  tone="neutral"
                  appearance="soft"
                  className="personal-notification-row__resolved"
                >
                  {resolvedLabel}
                </StatusChip>
              ) : null}
              {trailingExtra}
            </span>
            {showMarkRead && markReadAction ? (
              <Button
                type="button"
                variant="ghost"
                tone="primary"
                size="sm"
                shape="auto"
                className="personal-notification-row__mark-read"
                disabled={markReadAction.pending}
                onClick={(event) => {
                  event.stopPropagation();
                  markReadAction.onMarkRead();
                }}
              >
                {t("notifications.markRead")}
              </Button>
            ) : null}
          </div>
        }
      />
      <ExitsCleanListRowTrailing className="personal-notification-row__trailing">
        {navigable ? (
          <ChevronRight
            className="personal-notification-row__chevron"
            aria-hidden
            strokeWidth={2.25}
          />
        ) : null}
      </ExitsCleanListRowTrailing>
    </ExitsCleanListRow>
  );
}
