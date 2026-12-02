import { Bell } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlatformApiError } from "@/api/platform/platform-http";
import type { PersonalInAppNotificationDto } from "@/api/platform/personal-types";
import { listArchivedPersonalNotifications } from "@/api/platform/personal-people-client";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import {
  ExitsCleanList,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { LoadingState } from "@/components/ui/skeleton";
import {
  formatNotificationMonthHeading,
  groupNotificationsByMonth,
  resolveArchivedNotificationStatusLabel,
} from "@/features/personal/notification-archive";
import { PersonalNotificationRow } from "@/features/personal/PersonalNotificationRow";
import {
  useArchivedPersonalNotificationsQuery,
  useMarkNotificationReadMutation,
  usePersonalConnectionRequestsQuery,
} from "@/features/personal/people-queries";
import {
  localizePersonalNotification,
  resolveNotificationDeepLink,
} from "@/features/personal/personal-notifications";
import { useI18n } from "@/i18n/I18nProvider";
import { usePreferences } from "@/hooks/usePreferences";
import "@/features/personal/personal-notifications-ui.css";

const ARCHIVE_PAGE_SIZE = 30;

export function ArchivedNotificationsPage() {
  const { t } = useI18n();
  const { preferences } = usePreferences();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const unreadOnly = tab === "unread";
  const archiveQuery = useArchivedPersonalNotificationsQuery(unreadOnly);
  const connectionsQuery = usePersonalConnectionRequestsQuery();
  const markRead = useMarkNotificationReadMutation();
  const [extraItems, setExtraItems] = useState<PersonalInAppNotificationDto[]>([]);
  const [nextPage, setNextPage] = useState(2);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [reachedEnd, setReachedEnd] = useState(false);

  const connectionStatusById = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of connectionsQuery.data ?? []) {
      map.set(row.id, row.status);
    }
    return map;
  }, [connectionsQuery.data]);

  if (archiveQuery.isLoading) {
    return (
      <section className="personal-page exits-page personal-notifications-archived flex w-full min-w-0 flex-col">
        <PageHeader
          variant="compact"
          contextual
          title={t("notifications.archiveTitle")}
          description={t("notifications.archiveLede")}
          backTo="/personal/notifications"
          backLabel={t("notifications.title")}
        />
        <LoadingState label={t("loading.label")} />
      </section>
    );
  }

  if (archiveQuery.error && extraItems.length === 0) {
    const err = archiveQuery.error;
    return (
      <ErrorState
        title={t("error.title")}
        detail={err instanceof PlatformApiError ? err.message : t("error.body")}
        error={err}
      />
    );
  }

  const page1Items = archiveQuery.data?.items ?? [];
  const totalCount = archiveQuery.data?.totalCount ?? 0;
  const items = dedupeById([...page1Items, ...extraItems]);
  const groups = groupNotificationsByMonth(items);
  const hasMore = !reachedEnd && items.length < totalCount;

  async function loadMore() {
    if (loadingMore || !hasMore) {
      return;
    }
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await listArchivedPersonalNotifications(nextPage, ARCHIVE_PAGE_SIZE, {
        unreadOnly,
      });
      setExtraItems((prev) => dedupeById([...prev, ...page.items]));
      setNextPage((p) => p + 1);
      if (
        page.items.length === 0
        || page1Items.length + extraItems.length + page.items.length >= page.totalCount
      ) {
        setReachedEnd(true);
      }
    } catch (err) {
      setLoadMoreError(
        err instanceof PlatformApiError ? err.message : t("notifications.archiveLoadMoreError"),
      );
    } finally {
      setLoadingMore(false);
    }
  }

  function onTabChange(key: "all" | "unread") {
    setTab(key);
    setExtraItems([]);
    setNextPage(2);
    setReachedEnd(false);
    setLoadMoreError(null);
  }

  function statusLabel(
    statusKey: ReturnType<typeof resolveArchivedNotificationStatusLabel>,
  ): string | null {
    if (statusKey === "read" || statusKey === "unread") {
      return null;
    }
    if (statusKey === "connected") return t("notifications.archiveStatus.connected");
    if (statusKey === "declined") return t("notifications.archiveStatus.declined");
    if (statusKey === "revoked") return t("notifications.archiveStatus.revoked");
    if (statusKey === "expired") return t("notifications.archiveStatus.expired");
    if (statusKey === "resolved") return t("notifications.archiveStatus.resolved");
    return null;
  }

  return (
    <section
      className="personal-page exits-page personal-notifications-archived flex w-full min-w-0 flex-col"
      data-testid="personal-notifications-archived-page"
      data-design="clean-list"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("notifications.archiveTitle")}
        description={t("notifications.archiveLede")}
        backTo="/personal/notifications"
        backLabel={t("notifications.title")}
      />

      <div className="personal-notifications-filter personal-notifications-filter--sticky">
        <ExitsSegmentedControl
          label={t("notifications.archiveTitle")}
          hideLabel
          appearance="solid"
          shape="pill"
          size="md"
          fitContent
          value={tab}
          onChange={onTabChange}
          options={[
            {
              value: "all",
              label: t("notifications.tabAll"),
              testId: "archived-notifications-tab-all",
            },
            {
              value: "unread",
              label: t("notifications.tabUnread"),
              testId: "archived-notifications-tab-unread",
            },
          ]}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          appearance="clean"
          align="center"
          className="personal-notifications-empty"
          icon={<Bell strokeWidth={1.75} aria-hidden />}
          title={t("notifications.archiveEmptyTitle")}
          detail={t("notifications.archiveEmptyBody")}
        />
      ) : (
        <div className="personal-notifications-archived__groups">
          {groups.map((group) => (
            <section key={group.key} className="flex flex-col">
              <h2 className="personal-notifications-archived__group-title">
                {formatNotificationMonthHeading(group, preferences.locale)}
              </h2>
              <ExitsCleanList data-testid={`archived-notifications-group-${group.key}`}>
                <ExitsCleanListRows>
                  {group.items.map((item) => {
                    const localized = localizePersonalNotification(item, t);
                    const statusKey = resolveArchivedNotificationStatusLabel(
                      item,
                      item.relatedId ? connectionStatusById.get(item.relatedId) : null,
                    );
                    const destination = resolveNotificationDeepLink(
                      item.relatedType,
                      item.relatedId,
                    );
                    const navigable = destination !== "/personal/notifications";
                    const resolved = statusLabel(statusKey);
                    return (
                      <PersonalNotificationRow
                        key={item.id}
                        item={item}
                        title={localized.title}
                        preview={localized.preview}
                        navigable={navigable}
                        resolvedLabel={resolved}
                        testId={`archived-notification-row-${item.id}`}
                        onActivate={() => {
                          if (!item.isRead) {
                            markRead.mutate(item.id);
                          }
                          if (navigable) {
                            navigate(destination);
                          }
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

      {hasMore ? (
        <div className="personal-notifications-archived__load-more">
          {loadMoreError ? (
            <p className="m-0 text-[length:var(--exits-text-sm)] text-muted" role="alert">
              {loadMoreError}
            </p>
          ) : null}
          <Button
            type="button"
            variant="soft"
            tone="primary"
            size="md"
            shape="auto"
            disabled={loadingMore}
            data-testid="archived-notifications-load-more"
            onClick={() => void loadMore()}
          >
            {loadingMore ? t("loading.label") : t("notifications.loadMore")}
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function dedupeById(items: PersonalInAppNotificationDto[]): PersonalInAppNotificationDto[] {
  const seen = new Set<string>();
  const result: PersonalInAppNotificationDto[] = [];
  for (const item of items) {
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    result.push(item);
  }
  return result;
}
