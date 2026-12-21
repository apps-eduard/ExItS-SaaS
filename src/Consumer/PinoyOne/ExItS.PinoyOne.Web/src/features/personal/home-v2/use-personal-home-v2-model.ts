import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPersonalDashboard } from "@/api/platform/personal-dashboard-client";
import { listPersonalNotifications } from "@/api/platform/personal-social-client";
import {
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
} from "@/api/platform/personal-utang-client";
import {
  listPersonalTodos,
  summarizeTodoCounts,
} from "@/api/platform/personal-todo-client";
import { buildHomeRecentActivityItems } from "@/features/personal/home-recent-activity";
import { useHomeRecentActivitySources } from "@/features/personal/use-home-recent-activity-sources";
import { loadStoresToPayPreview } from "@/features/personal/stores-to-pay";
import {
  buildHomeAttentionItems,
  isActiveUtangAccount,
  mergeUtangAccounts,
} from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { usePersonalOfflineContext } from "@/features/personal/local-store/personal-local-store";
import { listCachedPersonalTodos } from "@/features/personal/local-store/personal-todo-cache";

/** Shared live Personal Home data model for V2 preview (same APIs as `/personal`). */
export function usePersonalHomeV2Model() {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const offline = usePersonalOfflineContext();
  const [cachedTodos, setCachedTodos] = useState<
    Awaited<ReturnType<typeof listCachedPersonalTodos>>
  >([]);

  const dashboardQuery = useQuery({
    queryKey: ["personal", "dashboard"],
    queryFn: ({ signal }) => getPersonalDashboard(signal),
  });
  const todosQuery = useQuery({
    queryKey: ["personal", "todos"],
    queryFn: ({ signal }) => listPersonalTodos(signal),
    enabled: online,
    staleTime: 30_000,
    meta: { suppressGlobalError: true, operation: "list personal todos" },
  });
  const contactsQuery = useQuery({
    queryKey: ["personal", "utang", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online,
  });
  const lentQuery = useQuery({
    queryKey: ["personal", "utang", "lent"],
    queryFn: ({ signal }) => listLentRelationships(signal),
    enabled: online,
  });
  const oweQuery = useQuery({
    queryKey: ["personal", "utang", "owe"],
    queryFn: ({ signal }) => listBorrowedRelationships(signal),
    enabled: online,
  });
  const storesToPayQuery = useQuery({
    queryKey: ["personal", "home", "stores-to-pay"],
    queryFn: ({ signal }) => loadStoresToPayPreview(signal),
    enabled: online,
  });
  const notificationsQuery = useQuery({
    queryKey: ["personal", "notifications", "recent"],
    queryFn: ({ signal }) => listPersonalNotifications(signal),
    enabled: online,
    meta: { suppressGlobalError: true, operation: "list personal notifications" },
  });

  useEffect(() => {
    if (!offline) return;
    let cancelled = false;
    void listCachedPersonalTodos(offline.db, offline.scopeBinding).then((rows) => {
      if (!cancelled) setCachedTodos(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [offline, todosQuery.dataUpdatedAt]);

  const accounts = useMemo(() => {
    if (!contactsQuery.data || !lentQuery.data || !oweQuery.data) return [];
    return mergeUtangAccounts(lentQuery.data, oweQuery.data, contactsQuery.data).filter(
      isActiveUtangAccount,
    );
  }, [contactsQuery.data, lentQuery.data, oweQuery.data]);

  const attentionItems = useMemo(() => {
    const pending = dashboardQuery.data?.pendingConfirmationCount ?? 0;
    return buildHomeAttentionItems({
      pendingConfirmationCount: pending,
      accounts,
    });
  }, [accounts, dashboardQuery.data?.pendingConfirmationCount]);

  const activitySources = useHomeRecentActivitySources(accounts);
  const todoActivityRows = todosQuery.isSuccess
    ? todosQuery.data
    : cachedTodos.length > 0
      ? cachedTodos
      : undefined;

  const recentActivityItems = useMemo(
    () =>
      buildHomeRecentActivityItems({
        notifications: notificationsQuery.data,
        accounts,
        history: activitySources.history,
        orders: activitySources.orders,
        todos: todoActivityRows,
        t,
      }),
    [
      accounts,
      activitySources.history,
      activitySources.orders,
      notificationsQuery.data,
      t,
      todoActivityRows,
    ],
  );

  const recentActivityLoading =
    recentActivityItems.length === 0 &&
    (notificationsQuery.isPending ||
      activitySources.historyLoading ||
      activitySources.ordersLoading);

  const recentActivityUnavailable =
    recentActivityItems.length === 0 &&
    !recentActivityLoading &&
    notificationsQuery.isError &&
    !activitySources.hasHistoryData &&
    !activitySources.hasOrdersData &&
    !(todoActivityRows && todoActivityRows.length > 0);

  const todoCounts = useMemo(() => {
    if (todosQuery.isSuccess) return summarizeTodoCounts(todosQuery.data);
    if (cachedTodos.length > 0) return summarizeTodoCounts(cachedTodos);
    return null;
  }, [cachedTodos, todosQuery.data, todosQuery.isSuccess]);

  return {
    online,
    dashboardQuery,
    todosQuery,
    storesToPayQuery,
    notificationsQuery,
    lentQuery,
    oweQuery,
    accounts,
    attentionItems,
    recentActivityItems,
    recentActivityLoading,
    recentActivityUnavailable,
    todoCounts,
    usingCachedTodoCounts: !todosQuery.isSuccess && cachedTodos.length > 0,
    cachedTodos,
  };
}
