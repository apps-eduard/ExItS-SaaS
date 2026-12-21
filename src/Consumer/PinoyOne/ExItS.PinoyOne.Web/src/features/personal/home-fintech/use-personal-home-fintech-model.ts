import { useMemo } from "react";
import {
  countActivePersonalHomeKpiRelationships,
  mergePersonalUtangRelationships,
  summarizePersonalYourRecordCounts,
} from "@/features/personal/personal-home-kpi-balance-history";
import { usePersonalHomeV2Model } from "@/features/personal/home-v2/use-personal-home-v2-model";
import {
  filterTodosByTab,
  sortPersonalTodos,
  type TodoAgendaTab,
} from "@/api/platform/personal-todo-client";
import type { SignatureStoreFinancialAmounts } from "@/components/exits/signature-financial";

/**
 * Live Personal Home fintech preview model.
 * Reuses V2 queries; adds My/Shared record counts and tabbed todo lists.
 * Totals: My Records + Shared With Me are independent backend series (no double-count).
 */
export function usePersonalHomeFintechModel() {
  const base = usePersonalHomeV2Model();

  const activeUtangBuckets = useMemo(() => {
    if (!base.lentQuery.data || !base.oweQuery.data) return null;
    return countActivePersonalHomeKpiRelationships(
      mergePersonalUtangRelationships(base.lentQuery.data, base.oweQuery.data),
    );
  }, [base.lentQuery.data, base.oweQuery.data]);

  const yourRecordCounts = useMemo(() => {
    if (activeUtangBuckets) {
      return summarizePersonalYourRecordCounts(activeUtangBuckets);
    }
    const dashboard = base.dashboardQuery.data;
    if (!dashboard) return { myRecords: 0, shared: 0 };
    return {
      myRecords: dashboard.activeRelationshipCount,
      shared: dashboard.sharedWithMeActiveCount ?? 0,
    };
  }, [activeUtangBuckets, base.dashboardQuery.data]);

  /** Active relationship counts for Home Quick Action badges (I lent / I owe). */
  const utangQuickActionCounts = useMemo(() => {
    if (!activeUtangBuckets) return { lent: 0, owe: 0 };
    return {
      lent: activeUtangBuckets["my-record-lent"] + activeUtangBuckets["shared-lent"],
      owe: activeUtangBuckets["my-record-owe"] + activeUtangBuckets["shared-owe"],
    };
  }, [activeUtangBuckets]);

  const dashboard = base.dashboardQuery.data;

  const financial = useMemo(() => {
    if (!dashboard) return null;
    const myLent = dashboard.totalLentBalance;
    const sharedLent = dashboard.sharedWithMeLentBalance ?? 0;
    const myOwe = dashboard.totalBorrowedBalance;
    const sharedOwe = dashboard.sharedWithMeBorrowedBalance ?? 0;
    return {
      lent: {
        myRecords: myLent,
        sharedWithMe: sharedLent,
        /** Safe sum: distinct relationship ownership series from dashboard DTO. */
        total: myLent + sharedLent,
      },
      owe: {
        myRecords: myOwe,
        sharedWithMe: sharedOwe,
        total: myOwe + sharedOwe,
      },
    };
  }, [dashboard]);

  const storeFinancial = useMemo((): SignatureStoreFinancialAmounts | null => {
    const preview = base.storesToPayQuery.data;
    if (!preview) return null;
    const fin = preview.financial;
    if (preview.statementsUnavailable || fin.panel === "unavailable") {
      return {
        total: 0,
        unpaidOrders: null,
        creditLimit: null,
        creditUsed: null,
        availableCredit: null,
        utilizationPercent: null,
        panel: "unavailable",
      };
    }
    return {
      total: fin.totalOutstanding ?? 0,
      unpaidOrders: fin.unpaidOrderCount,
      creditLimit:
        fin.totalActiveCreditLimit > 0 ? fin.totalActiveCreditLimit : null,
      creditUsed: fin.creditUsed,
      availableCredit: fin.availableCredit,
      utilizationPercent: fin.utilizationPercent,
      panel: fin.panel,
    };
  }, [base.storesToPayQuery.data]);

  const todoRows = useMemo(() => {
    const source = base.todosQuery.isSuccess
      ? base.todosQuery.data
      : base.cachedTodos.length > 0
        ? base.cachedTodos
        : [];
    return sortPersonalTodos(source);
  }, [base.cachedTodos, base.todosQuery.data, base.todosQuery.isSuccess]);

  function todosForTab(tab: Extract<TodoAgendaTab, "today" | "upcoming" | "overdue">) {
    return filterTodosByTab(todoRows, tab).slice(0, 5);
  }

  const unreadNotificationCount = useMemo(() => {
    const rows = base.notificationsQuery.data;
    if (!rows) return 0;
    return rows.filter((n) => !n.isRead).length;
  }, [base.notificationsQuery.data]);

  return {
    ...base,
    financial,
    storeFinancial,
    storeFinancialLoading: base.storesToPayQuery.isPending,
    storeFinancialError: base.storesToPayQuery.isError,
    yourRecordCounts,
    utangQuickActionCounts,
    todosForTab,
    unreadNotificationCount,
  };
}
