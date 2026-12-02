import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpDown,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Contact,
  Filter,
  HandCoins,
  History,
  PenLine,
  Scale,
  type LucideIcon,
} from "lucide-react";
import { EmptyState } from "@/components/exits/EmptyState";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import { PageHeader } from "@/components/exits/PageHeader";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { UtangAccountHeroMeta } from "@/features/personal/utang/UtangListMeta";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import type { MessageKey } from "@/i18n/messages";
import "@/components/exits/exits-timeline.css";
import "@/features/personal/home-v3/personal-home-v3-page.css";
import "@/features/personal/utang/utang-account-details.css";

export type UtangActivityViewRow = {
  id: string;
  entryTitle: string;
  entryType: string;
  signedDelta: number;
  balanceAfter: number;
  affectsBalance: boolean;
  isOpening: boolean;
  isSettlement: boolean;
  status: string;
  statusText: string;
  showStatus: boolean;
  notes: string | null;
  createdAtUtc: string;
  dueDateUtc: string | null;
  pendingIncoming: boolean;
  pendingOutgoing: boolean;
  disputeReason: string | null;
  actions?: ReactNode;
};

export type UtangAccountDetailsViewProps = {
  personName: string;
  perspectiveLent: boolean;
  currentBalance: number;
  dueDateUtc?: string | null;
  transactionDate?: string | null;
  createdAtUtc?: string | null;
  ledgerLabel: string;
  statusLabel: string;
  ownershipMine: boolean;
  shared: boolean;
  contactTypeLabel: string;
  directionLabel: string;
  backTo: string;
  backLabel: MessageKey | string;
  onBack?: () => void;
  ownerManagesHint?: string | null;
  offlineNotice?: ReactNode;
  /** Pending / settlement / mark-settled notices between hero and activity. */
  notices?: ReactNode;
  showSettle: boolean;
  showUpdateBalance: boolean;
  settleDisabled?: boolean;
  onSettle: () => void;
  onUpdateBalance: () => void;
  showViewContact: boolean;
  showReminders: boolean;
  showLend: boolean;
  showBorrow: boolean;
  onViewContact: () => void;
  onReminders: () => void;
  onLend: () => void;
  onBorrow: () => void;
  activityRows: UtangActivityViewRow[];
  activitySearch: string;
  onActivitySearchChange: (value: string) => void;
  activityError?: ReactNode;
  dialogs?: ReactNode;
};

type ActivitySort = "newest" | "oldest" | "amount";
type ActivityFilter = "all" | "confirmed" | "pending";

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function entryIcon(row: UtangActivityViewRow): LucideIcon {
  if (row.isSettlement) return CheckCircle2;
  if (row.status === "Pending") return History;
  if (row.entryType === "Payment") return ArrowDownLeft;
  if (row.entryType === "Adjustment") return Scale;
  if (row.entryType === "Loan") return HandCoins;
  return ArrowUpRight;
}

function entryStatusTone(
  row: UtangActivityViewRow,
): "neutral" | "success" | "warning" | "danger" | "info" {
  if (row.status === "Pending") return "warning";
  if (row.status === "Disputed" || row.status === "Cancelled") return "danger";
  if (row.isSettlement || row.status === "Confirmed") return "success";
  return "info";
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayLabel(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Shared Account Details presentation for Money I Lent / Money I Owe.
 * Mutations and dialogs stay in the page host.
 */
export function UtangAccountDetailsView({
  personName,
  perspectiveLent,
  currentBalance,
  dueDateUtc,
  transactionDate,
  createdAtUtc,
  ledgerLabel,
  statusLabel,
  ownershipMine,
  shared,
  contactTypeLabel,
  directionLabel,
  backTo,
  backLabel,
  onBack,
  ownerManagesHint,
  offlineNotice,
  notices,
  showSettle,
  showUpdateBalance,
  settleDisabled,
  onSettle,
  onUpdateBalance,
  showViewContact,
  showReminders,
  showLend,
  showBorrow,
  onViewContact,
  onReminders,
  onLend,
  onBorrow,
  activityRows,
  activitySearch,
  onActivitySearchChange,
  activityError,
  dialogs,
}: UtangAccountDetailsViewProps) {
  const { t } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState<ActivitySort>("newest");
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const showHeroActions = showSettle || showUpdateBalance;
  const showQa = showViewContact || showReminders || showLend || showBorrow;
  const detailQuickActions = useMemo((): ExitsQuickActionItem[] => {
    const items: ExitsQuickActionItem[] = [];
    if (showViewContact) {
      items.push({
        id: "contact",
        tone: "contact",
        label: t("personal.utang.qaContactShort"),
        Icon: Contact,
        testId: "utang-qa-view-contact",
        ariaLabel: t("personal.utang.qaViewContact"),
        onClick: onViewContact,
      });
    }
    if (showReminders) {
      items.push({
        id: "remind",
        tone: "remind",
        label: t("personal.utang.qaRemindShort"),
        Icon: BellRing,
        testId: "utang-qa-reminders",
        ariaLabel: t("personal.utang.qaCreateReminders"),
        ariaHasPopup: true,
        onClick: onReminders,
      });
    }
    if (showLend) {
      items.push({
        id: "lend",
        tone: "lent",
        label: t("personal.utang.qaLendShort"),
        Icon: ArrowUpRight,
        iconStrokeWidth: 2.25,
        testId: "utang-qa-lend",
        ariaLabel: t("personal.utang.recordLent"),
        onClick: onLend,
      });
    }
    if (showBorrow) {
      items.push({
        id: "borrow",
        tone: "owe",
        label: t("personal.utang.qaBorrowShort"),
        Icon: ArrowDownLeft,
        iconStrokeWidth: 2.25,
        testId: "utang-qa-borrow",
        ariaLabel: t("personal.utang.recordOwe"),
        onClick: onBorrow,
      });
    }
    return items;
  }, [
    onBorrow,
    onLend,
    onReminders,
    onViewContact,
    showBorrow,
    showLend,
    showReminders,
    showViewContact,
    t,
  ]);
  const initials = initialsFromName(personName);

  /** Ownership · contact type · status — each distinct label once. */
  const heroBadges = useMemo(() => {
    const items: Array<{
      key: string;
      label: string;
      tone: "neutral" | "success" | "info";
      testId: string;
    }> = [];
    const seen = new Set<string>();
    const push = (
      key: string,
      label: string,
      tone: "neutral" | "success" | "info",
      testId: string,
    ) => {
      const normalized = label.trim().toLowerCase();
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      items.push({ key, label, tone, testId });
    };
    push(
      "ledger",
      ledgerLabel,
      ownershipMine ? "info" : "neutral",
      "utang-detail-ledger",
    );
    push(
      "contact",
      contactTypeLabel,
      shared ? "success" : "info",
      "utang-detail-contact",
    );
    push(
      "status",
      statusLabel,
      statusLabel.toLowerCase().includes("settled") ||
        statusLabel.toLowerCase().includes("closed")
        ? "neutral"
        : "success",
      "utang-detail-status",
    );
    return items;
  }, [ledgerLabel, contactTypeLabel, statusLabel, ownershipMine, shared]);

  const filtered = useMemo(() => {
    let rows = activityRows;
    if (filter === "confirmed") {
      rows = rows.filter((r) => r.status === "Confirmed");
    } else if (filter === "pending") {
      rows = rows.filter((r) => r.status === "Pending");
    }
    const next = [...rows];
    if (sort === "oldest") {
      next.sort((a, b) => a.createdAtUtc.localeCompare(b.createdAtUtc));
    } else if (sort === "amount") {
      next.sort((a, b) => Math.abs(b.signedDelta) - Math.abs(a.signedDelta));
    } else {
      next.sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc));
    }
    return next;
  }, [activityRows, filter, sort]);

  const groups = useMemo(() => {
    const map = new Map<string, UtangActivityViewRow[]>();
    for (const row of filtered) {
      const key = dayKey(row.createdAtUtc);
      const list = map.get(key) ?? [];
      list.push(row);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [filtered]);

  function cycleFilter() {
    const order: ActivityFilter[] = ["all", "confirmed", "pending"];
    setFilter(order[(order.indexOf(filter) + 1) % order.length]!);
  }

  function cycleSort() {
    const order: ActivitySort[] = ["newest", "oldest", "amount"];
    setSort(order[(order.indexOf(sort) + 1) % order.length]!);
  }

  const backLabelText =
    typeof backLabel === "string" && backLabel.includes(".")
      ? t(backLabel as MessageKey)
      : String(backLabel);

  return (
    <div
      className={cn(
        "personal-page utang-account-details exits-page",
        perspectiveLent ? "utang-account-details--lent" : "utang-account-details--owe",
      )}
      data-testid="personal-utang-detail"
      data-perspective={perspectiveLent ? "lent" : "owe"}
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.utang.accountDetails")}
        backTo={backTo}
        backLabel={backLabelText}
        backTestId="page-header-back-utang-detail"
        onBack={onBack}
      />

      {offlineNotice}

      <section
        className="utang-account-details__hero"
        aria-label={t("personal.utang.balance")}
        data-testid="utang-balance-card"
      >
        <div
          className="utang-account-details__avatar"
          data-testid="utang-detail-avatar"
          aria-hidden
        >
          {initials}
        </div>

        <h1 className="utang-account-details__name" data-testid="utang-detail-name">
          {personName}
        </h1>

        <div className="utang-account-details__badges exits-badge-group">
          {heroBadges.map((badge) => (
            <Badge
              key={badge.key}
              tone={badge.tone}
              appearance="soft"
              size="sm"
              data-testid={badge.testId}
            >
              {badge.label}
            </Badge>
          ))}
        </div>

        <p
          className={cn(
            "utang-account-details__balance",
            perspectiveLent
              ? "utang-account-details__balance--receivable"
              : "utang-account-details__balance--payable",
          )}
        >
          <MoneyDisplay amount={currentBalance} className="utang-balance-card__amount" />
        </p>

        <p className="utang-account-details__direction">{directionLabel}</p>

        <UtangAccountHeroMeta
          transactionDate={transactionDate}
          createdAtUtc={createdAtUtc}
          dueDateUtc={dueDateUtc}
        />

        {ownerManagesHint ? (
          <p className="utang-account-details__owner-hint" data-testid="utang-detail-owner-manages">
            {ownerManagesHint}
          </p>
        ) : null}

        {showHeroActions ? (
          <div
            className={cn(
              "utang-account-details__actions",
              !(showSettle && showUpdateBalance) && "utang-account-details__actions--single",
            )}
          >
            {showSettle ? (
              <Button
                type="button"
                variant="solid"
                tone="primary"
                className="min-w-0"
                disabled={settleDisabled}
                data-testid="utang-settle"
                onClick={onSettle}
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                {t("personal.utang.settle")}
              </Button>
            ) : null}
            {showUpdateBalance ? (
              <Button
                type="button"
                variant="outline"
                tone="primary"
                className="min-w-0"
                data-testid="utang-qa-update-balance"
                onClick={onUpdateBalance}
              >
                <PenLine className="size-4 shrink-0" aria-hidden />
                {t("personal.utang.qaUpdateBalance")}
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>

      {notices}

      {showQa ? (
        <ExitsQuickActions
          className="utang-account-details__qa"
          testId="utang-detail-quick-actions"
          ariaLabel={t("personal.home.quickActions")}
          actions={detailQuickActions}
        />
      ) : null}

      <section
        className="utang-account-details__activity"
        aria-label={t("personal.utang.activity")}
        data-testid="utang-activity-card"
      >
        <h2 className="utang-account-details__activity-head">{t("personal.utang.activity")}</h2>

        {activityError}

        {activityRows.length > 0 ? (
          <div
            className={cn(
              "utang-account-details__toolbar",
              searchOpen && "utang-account-details__toolbar--search-open",
            )}
          >
            <div className="utang-account-details__search">
              <ExitsExpandableSearch
                layoutGroupId="utang-account-activity"
                collapsedWidth="100%"
                value={activitySearch}
                onValueChange={onActivitySearchChange}
                expanded={searchOpen}
                onExpandedChange={setSearchOpen}
                label={t("personal.utang.searchShort")}
                placeholder={t("personal.utang.activitySearchPlaceholder")}
                searchAriaLabel={t("personal.utang.activitySearchLabel")}
                clearAriaLabel={t("personal.utang.searchClear")}
                closeAriaLabel={t("personal.utang.searchClose")}
                data-testid="utang-activity-search"
              />
            </div>
            {!searchOpen ? (
              <div className="utang-account-details__tools">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="utang-account-details__tool"
                  aria-pressed={filter !== "all"}
                  aria-label={t("personal.utang.filterLabel")}
                  data-testid="utang-activity-filter"
                  onClick={cycleFilter}
                >
                  <Filter className="size-4 shrink-0" aria-hidden />
                  <span>{t("personal.utang.filterShort")}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="utang-account-details__tool"
                  aria-pressed={sort !== "newest"}
                  aria-label={t("personal.utang.sortLabel")}
                  data-testid="utang-activity-sort"
                  data-sort={sort}
                  onClick={cycleSort}
                >
                  <ArrowUpDown className="size-4 shrink-0" aria-hidden />
                  <span>{t("personal.utang.sortShort")}</span>
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        {activityRows.length === 0 ? (
          <EmptyState
            align="center"
            icon={<History className="size-5" strokeWidth={1.75} />}
            title={t("personal.utang.historyEmptyTitle")}
            detail={t("personal.utang.historyEmptyDetail")}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            variant="filtered"
            align="center"
            icon={<History className="size-5" strokeWidth={1.75} />}
            title={t("personal.utang.activityFilterEmptyTitle")}
            detail={t("personal.utang.activityFilterEmptyDetail")}
            testId="utang-activity-list-empty"
          />
        ) : (
          <div data-testid="utang-history" className="utang-account-details__history">
            {groups.map(([key, rows]) => (
              <section key={key} className="utang-account-details__day-block">
                <div className="utang-account-details__day">
                  <span className="utang-account-details__day-label">
                    {dayLabel(rows[0]!.createdAtUtc, "en-GB")}
                  </span>
                  <span className="utang-account-details__day-rule" aria-hidden />
                </div>
                <ol className="exits-timeline utang-account-details__day-group">
                  {rows.map((row) => {
                    const Icon = entryIcon(row);
                    const tone = entryStatusTone(row);
                    return (
                      <li
                        key={row.id}
                        className="exits-timeline__item"
                        data-testid={`utang-history-entry-${row.id}`}
                      >
                        <div
                          className={cn("exits-timeline__dot", `exits-timeline__dot--${tone}`)}
                          aria-hidden
                        >
                          <Icon className="size-3.5" strokeWidth={2} />
                        </div>
                        <div className="exits-timeline__body utang-tx-row">
                          <div className="utang-tx-row__headline">
                            <h3
                              className="utang-tx-row__title"
                              data-testid={`utang-entry-action-${row.id}`}
                            >
                              {row.entryTitle}
                            </h3>
                            <span
                              className={cn(
                                "utang-tx-row__amount",
                                perspectiveLent
                                  ? "utang-tx-row__amount--receivable"
                                  : "utang-tx-row__amount--payable",
                              )}
                            >
                              <MoneyDisplay amount={row.signedDelta} />
                            </span>
                          </div>

                          <div className="utang-tx-row__stack">
                            {!row.isOpening && row.affectsBalance ? (
                              <p className="utang-tx-row__meta">
                                {t("personal.utang.balanceAfter")}:{" "}
                                <MoneyDisplay amount={row.balanceAfter} />
                              </p>
                            ) : null}
                            {!row.isOpening && !row.affectsBalance ? (
                              <p
                                className="utang-tx-row__meta"
                                data-testid={`utang-no-balance-${row.id}`}
                              >
                                {t("personal.utang.noBalanceChange")}
                              </p>
                            ) : null}
                            {row.notes ? (
                              <p
                                className="utang-tx-row__meta"
                                data-testid={`utang-entry-purpose-${row.id}`}
                              >
                                {row.notes}
                              </p>
                            ) : null}
                            {row.pendingIncoming ? (
                              <p
                                className="utang-tx-row__meta"
                                data-testid={`utang-waiting-you-${row.id}`}
                              >
                                {t("personal.utang.recordedForReview").replace(
                                  "{name}",
                                  personName,
                                )}
                              </p>
                            ) : null}
                            {row.pendingOutgoing ? (
                              <p
                                className="utang-tx-row__meta"
                                data-testid={`utang-waiting-other-${row.id}`}
                              >
                                {t("personal.utang.waitingForName").replace("{name}", personName)}
                              </p>
                            ) : null}
                            {row.disputeReason ? (
                              <p className="utang-tx-row__meta">{row.disputeReason}</p>
                            ) : null}

                            <p className="utang-tx-row__time">
                              {new Date(row.createdAtUtc).toLocaleTimeString(undefined, {
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </p>

                            <div className="utang-tx-row__badges exits-badge-group">
                              {row.showStatus ? (
                                <Badge
                                  tone={
                                    row.status === "Pending"
                                      ? "warning"
                                      : row.status === "Confirmed"
                                        ? "success"
                                        : "neutral"
                                  }
                                  appearance="soft"
                                  size="sm"
                                  data-testid={`utang-entry-status-${row.id}`}
                                >
                                  {row.statusText}
                                </Badge>
                              ) : null}
                              {!ownershipMine ? (
                                <Badge
                                  tone="neutral"
                                  appearance="soft"
                                  size="sm"
                                  className="max-md:hidden"
                                >
                                  {t("personal.utang.readOnly")}
                                </Badge>
                              ) : null}
                            </div>

                            {row.actions ? (
                              <div className="utang-tx-row__actions">{row.actions}</div>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        )}
      </section>

      {dialogs}
    </div>
  );
}
