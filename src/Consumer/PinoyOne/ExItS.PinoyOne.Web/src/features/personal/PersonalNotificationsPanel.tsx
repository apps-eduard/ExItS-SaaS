import { Archive, Bell, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PlatformApiError } from "@/api/platform/platform-http";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import {
  ExitsCleanList,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { LoadingState } from "@/components/ui/skeleton";
import { groupNotificationsByDay } from "@/features/personal/notification-archive";
import { PersonalNotificationRow } from "@/features/personal/PersonalNotificationRow";
import {
  useMarkNotificationReadMutation,
  usePersonalNotificationsQuery,
} from "@/features/personal/people-queries";
import {
  localizePersonalNotification,
  resolveNotificationDeepLink,
} from "@/features/personal/personal-notifications";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/personal-notifications-ui.css";

type PersonalNotificationsPanelProps = {
  /** Called after navigating to a notification destination (e.g. close overlay). */
  onNavigateAway?: () => void;
};

/** Shared personal notifications body — page and floating drawer / sheet. */
export function PersonalNotificationsPanel({ onNavigateAway }: PersonalNotificationsPanelProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const notificationsQuery = usePersonalNotificationsQuery();
  const markRead = useMarkNotificationReadMutation();

  if (notificationsQuery.isLoading) {
    return <LoadingState label={t("loading.label")} />;
  }

  if (notificationsQuery.error) {
    const err = notificationsQuery.error;
    return (
      <ErrorState
        title={t("error.title")}
        detail={err instanceof PlatformApiError ? err.message : t("error.body")}
        error={err}
      />
    );
  }

  const items = notificationsQuery.data ?? [];
  const visible = tab === "unread" ? items.filter((item) => !item.isRead) : items;
  const groups = groupNotificationsByDay(visible);

  return (
    <div
      className="personal-notifications-panel"
      data-testid="personal-notifications-panel"
    >
      <div className="personal-notifications-filter">
        <ExitsSegmentedControl
          label={t("notifications.title")}
          hideLabel
          appearance="solid"
          shape="pill"
          size="md"
          fitContent
          value={tab}
          onChange={(value) => setTab(value)}
          options={[
            { value: "all", label: t("notifications.tabAll"), testId: "notifications-tab-all" },
            {
              value: "unread",
              label: t("notifications.tabUnread"),
              testId: "notifications-tab-unread",
            },
          ]}
        />
      </div>

      <div className="personal-notifications-panel__list">
        {visible.length === 0 ? (
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-notifications-empty"
            icon={<Bell strokeWidth={1.75} aria-hidden />}
            title={
              tab === "unread" ? t("notifications.unreadEmptyTitle") : t("notifications.emptyTitle")
            }
            detail={
              tab === "unread" ? t("notifications.unreadEmptyBody") : t("notifications.emptyBody")
            }
          />
        ) : (
          <div className="flex flex-col">
            {groups.map((group) => (
              <section
                key={group.key}
                className="personal-notifications-panel__group"
                aria-label={
                  group.key === "today"
                    ? t("notifications.group.today")
                    : group.key === "yesterday"
                      ? t("notifications.group.yesterday")
                      : t("notifications.group.earlier")
                }
              >
                <h2 className="personal-notifications-panel__group-title">
                  {group.key === "today"
                    ? t("notifications.group.today")
                    : group.key === "yesterday"
                      ? t("notifications.group.yesterday")
                      : t("notifications.group.earlier")}
                </h2>
                <ExitsCleanList ownInlineInset={false} data-testid={`notifications-group-${group.key}`}>
                  <ExitsCleanListRows>
                    {group.items.map((item) => {
                      const localized = localizePersonalNotification(item, t);
                      const destination = resolveNotificationDeepLink(
                        item.relatedType,
                        item.relatedId,
                      );
                      const navigable = destination !== "/personal/notifications";
                      return (
                        <PersonalNotificationRow
                          key={item.id}
                          item={item}
                          title={localized.title}
                          preview={localized.preview}
                          navigable={navigable}
                          testId={`notification-row-${item.id}`}
                          markReadAction={
                            !item.isRead && !navigable
                              ? {
                                  pending: markRead.isPending,
                                  onMarkRead: () => {
                                    void markRead.mutateAsync(item.id);
                                  },
                                }
                              : null
                          }
                          onActivate={() => {
                            if (!item.isRead) {
                              markRead.mutate(item.id);
                            }
                            onNavigateAway?.();
                            navigate(destination);
                          }}
                        />
                      );
                    })}
                  </ExitsCleanListRows>
                </ExitsCleanList>
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="personal-notifications-panel__archive">
        <Link
          to="/personal/notifications/archived"
          className="personal-notifications-panel__archive-link"
          data-testid="notifications-view-archived"
          onClick={() => onNavigateAway?.()}
        >
          <span className="personal-notifications-panel__archive-icon" aria-hidden>
            <Archive strokeWidth={2.25} />
          </span>
          <span className="personal-notifications-panel__archive-label">
            {t("notifications.viewArchived")}
          </span>
          <ChevronRight
            className="personal-notifications-panel__archive-chevron"
            aria-hidden
            strokeWidth={2.25}
          />
        </Link>
      </div>
    </div>
  );
}
