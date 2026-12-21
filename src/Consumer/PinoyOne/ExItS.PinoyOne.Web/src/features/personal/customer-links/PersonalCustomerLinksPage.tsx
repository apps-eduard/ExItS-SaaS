import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  CalendarClock,
  Check,
  Hourglass,
  Loader2,
  RefreshCw,
  Store,
  Users,
  X,
} from "lucide-react";
import {
  acceptCustomerLinkRequest,
  blockBusinessFromCustomerLinkRequest,
  declineCustomerLinkRequest,
  listPendingCustomerLinkRequests,
  listResolvedCustomerLinkRequests,
  type PendingCustomerLinkRequestDto,
} from "@/api/platform/customer-link-requests-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
  ExitsCleanListSummary,
  formatCleanListDate,
} from "@/components/exits/ExitsCleanList";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import { PersonalCommerceChromePortals } from "@/features/customer-ordering/PersonalCommerceChromePortals";
import { usePersonalCommercePanelState } from "@/features/customer-ordering/PersonalCommercePanelState";
import { storeDisplayInitial } from "@/features/customer-ordering/personal-commerce-ui";
import {
  cascadeResolveSiblingRequests,
  groupByKey,
  siblingRequestIds,
  sortByNewestUtc,
  type ConsentRequestGroup,
} from "@/features/personal/consent-request-groups";
import { PERSONAL_NOTIFICATIONS_QUERY_KEY } from "@/features/personal/personal-notifications";
import { useConsentActionGuard } from "@/features/personal/useConsentActionGuard";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import "@/features/customer-ordering/linked-merchants-records.css";

const PENDING_QUERY_KEY = ["personal", "customer-link-requests"] as const;
const HISTORY_QUERY_KEY = ["personal", "customer-link-requests", "history"] as const;

function statusLabelKey(status: string): MessageKey {
  const normalized = status.trim().toLowerCase();
  switch (normalized) {
    case "active":
    case "accepted":
      return "personal.customerLinks.statusAccepted";
    case "declined":
      return "personal.customerLinks.statusDeclined";
    case "expired":
      return "personal.customerLinks.statusExpired";
    case "revoked":
      return "personal.customerLinks.statusRevoked";
    case "pending":
      return "personal.customerLinks.statusPending";
    default:
      return "personal.customerLinks.statusPending";
  }
}

function statusTone(
  status: string,
): "info" | "success" | "warning" | "danger" {
  const normalized = status.trim().toLowerCase();
  switch (normalized) {
    case "active":
    case "accepted":
      return "success";
    case "declined":
    case "revoked":
      return "danger";
    case "expired":
      return "info";
    case "pending":
    default:
      return "warning";
  }
}

function RequestAvatar({ name }: { name: string }) {
  return (
    <span className="linked-merchants-avatar" aria-hidden>
      {storeDisplayInitial(name)}
    </span>
  );
}

function matchesRequestSearch(
  request: PendingCustomerLinkRequestDto,
  search: string,
): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  return personalStoreDisplayName(request.organizationDisplayName)
    .toLowerCase()
    .includes(needle);
}

/** Requests tab panel — chrome owned by PersonalCommerceLayout. */
export function PersonalCustomerLinksPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { requests: panel, setRequests } = usePersonalCommercePanelState();
  const { search, searchOpen, filter: tab } = panel;
  const [actionError, setActionError] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<ConsentRequestGroup<PendingCustomerLinkRequestDto> | null>(
    null,
  );

  const pendingQuery = useQuery({
    queryKey: PENDING_QUERY_KEY,
    queryFn: ({ signal }) => listPendingCustomerLinkRequests(signal),
  });

  const historyQuery = useQuery({
    queryKey: HISTORY_QUERY_KEY,
    queryFn: ({ signal }) => listResolvedCustomerLinkRequests(signal),
  });

  async function invalidateAfterDecision() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: PENDING_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: HISTORY_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ["personal", "linked-merchants"] }),
      queryClient.invalidateQueries({ queryKey: PERSONAL_NOTIFICATIONS_QUERY_KEY }),
    ]);
  }

  const accept = useMutation({
    mutationFn: (id: string) => acceptCustomerLinkRequest(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidateAfterDecision();
    },
    onError: (error) => {
      if (error instanceof PlatformApiError && error.errorCode === "application.personal.profile.incomplete") {
        navigate("/personal/profile?complete=customer&return=/personal/customer-links");
      }
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.acceptFailed"),
      );
    },
  });

  const decline = useMutation({
    mutationFn: (id: string) => declineCustomerLinkRequest(id),
    onSuccess: async () => {
      setActionError(null);
      await invalidateAfterDecision();
    },
    onError: (error) =>
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.declineFailed"),
      ),
  });

  const blockBusiness = useMutation({
    mutationFn: (id: string) => blockBusinessFromCustomerLinkRequest(id),
    onSuccess: async () => {
      setActionError(null);
      setBlockTarget(null);
      await invalidateAfterDecision();
      await queryClient.invalidateQueries({ queryKey: ["personal", "blocked-businesses"] });
    },
    onError: (error) =>
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.blockFailed"),
      ),
  });

  const busy = accept.isPending || decline.isPending || blockBusiness.isPending;
  const { actionsDisabled, cooledDown, noteActionError, noteActionSuccess } =
    useConsentActionGuard(busy);
  const acceptingId = accept.isPending ? accept.variables : null;
  const decliningId = decline.isPending ? decline.variables : null;
  const blockingId = blockBusiness.isPending ? blockBusiness.variables : null;

  const groupedPendingItems = useMemo(() => {
    const items = (pendingQuery.data ?? []).filter((request) =>
      matchesRequestSearch(request, search),
    );
    return groupByKey(
      items,
      (request) => request.organizationId,
      sortByNewestUtc((request) => request.createdAtUtc),
    );
  }, [pendingQuery.data, search]);

  const filteredHistory = useMemo(
    () => (historyQuery.data ?? []).filter((request) => matchesRequestSearch(request, search)),
    [historyQuery.data, search],
  );

  const pendingCount = pendingQuery.data?.length ?? 0;
  const historyCount = historyQuery.data?.length ?? 0;
  const activeQuery = tab === "pending" ? pendingQuery : historyQuery;

  async function onAcceptGroup(group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) {
    setActionError(null);
    const primaryId = group.primary.id;
    const siblings = siblingRequestIds(primaryId, group.items);

    try {
      await accept.mutateAsync(primaryId);
      await cascadeResolveSiblingRequests(siblings, (requestId) =>
        decline.mutateAsync(requestId),
      );
      noteActionSuccess();
    } catch (error) {
      noteActionError(error);
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.acceptFailed"),
      );
    }
  }

  async function onDeclineGroup(group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) {
    setActionError(null);

    try {
      for (const request of group.items) {
        await decline.mutateAsync(request.id);
      }
      noteActionSuccess();
    } catch (error) {
      noteActionError(error);
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.declineFailed"),
      );
    }
  }

  async function onBlockGroup(group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) {
    setActionError(null);
    const primaryId = group.primary.id;
    const siblings = siblingRequestIds(primaryId, group.items);

    try {
      await blockBusiness.mutateAsync(primaryId);
      await cascadeResolveSiblingRequests(siblings, (requestId) =>
        decline.mutateAsync(requestId),
      );
      await queryClient.invalidateQueries({ queryKey: ["personal", "blocked-businesses"] });
      noteActionSuccess();
    } catch (error) {
      noteActionError(error);
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.customerLinks.blockFailed"),
      );
    }
  }

  return (
    <div
      className="customer-links-records linked-merchants-records flex min-w-0 flex-col gap-3"
      data-testid="personal-customer-links-page"
    >
      <PersonalCommerceChromePortals
        search={
          <div className="linked-merchants-records__search min-w-0">
            <ExitsExpandableSearch
              layoutGroupId="customer-links"
              collapsedWidth="100%"
              value={search}
              onValueChange={(next) => setRequests({ search: next })}
              expanded={searchOpen}
              onExpandedChange={(next) => setRequests({ searchOpen: next })}
              label={t("personal.customerLinks.search")}
              placeholder={t("personal.customerLinks.searchPlaceholder")}
              searchAriaLabel={t("personal.customerLinks.search")}
              clearAriaLabel={t("personal.todo.searchClear")}
              closeAriaLabel={t("personal.todo.searchClose")}
              data-testid="customer-links-search"
            />
          </div>
        }
        filters={
          <div
            className="customer-links-segments"
            data-testid="customer-links-tabs"
          >
            <ExitsSegmentedControl
              label={t("personal.customerLinks.title")}
              hideLabel
              id="customer-links-pending-history"
              value={tab}
              fitContent
              appearance="solid"
              shape="pill"
              size="md"
              onChange={(next) => {
                setActionError(null);
                setRequests({ filter: next });
              }}
              options={[
                {
                  value: "pending",
                  label: t("personal.customerLinks.listTitle"),
                  count: pendingCount,
                  testId: "customer-links-tab-pending",
                },
                {
                  value: "history",
                  label: t("personal.customerLinks.historyTitle"),
                  count: historyCount,
                  testId: "customer-links-tab-history",
                },
              ]}
            />
          </div>
        }
      />

      {actionError ? (
        <p
          className="m-0 px-[var(--personal-chrome-inline,0.75rem)] text-[length:var(--exits-text-sm)] text-destructive"
          role="alert"
        >
          {actionError}
        </p>
      ) : null}

      {tab === "pending" && !cooledDown ? (
        <p
          className="m-0 px-[var(--personal-chrome-inline,0.75rem)] text-[length:var(--exits-text-sm)] text-muted-foreground"
          role="status"
        >
          {t("personal.consentAction.waitCooldown")}
        </p>
      ) : null}

      {activeQuery.isPending ? (
        <LoadingSkeleton label={t("loading.label")} />
      ) : activeQuery.isError ? (
        <div className="flex flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]">
          <ErrorState
            title={t("personal.customerLinks.errorTitle")}
            detail={t("personal.customerLinks.errorDetail")}
          />
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            className="w-fit gap-2"
            onClick={() => void activeQuery.refetch()}
          >
            <RefreshCw className="size-4 shrink-0" aria-hidden />
            {t("orders.retry")}
          </Button>
        </div>
      ) : tab === "pending" ? (
        <PendingTabContent
          groupedItems={groupedPendingItems}
          actionsDisabled={actionsDisabled}
          acceptingId={acceptingId}
          decliningId={decliningId}
          blockingId={blockingId}
          onAcceptGroup={onAcceptGroup}
          onDeclineGroup={onDeclineGroup}
          onBlockGroup={(group) => setBlockTarget(group)}
          t={t}
        />
      ) : (
        <HistoryTabContent items={filteredHistory} t={t} />
      )}

      <ExitsConfirmDialog
        open={blockTarget != null}
        onOpenChange={(next) => {
          if (!blockBusiness.isPending && !next) setBlockTarget(null);
        }}
        variant="danger"
        icon={Ban}
        title={t("personal.customerLinks.blockBusiness")}
        description={t("personal.customerLinks.blockConfirm")}
        confirmLabel={t("personal.customerLinks.blockBusiness")}
        cancelLabel={t("people.add.cancel")}
        pending={blockBusiness.isPending}
        onConfirm={() => {
          if (blockTarget) void onBlockGroup(blockTarget);
        }}
        data-testid="customer-links-block-confirm"
      />
    </div>
  );
}

function PendingTabContent({
  groupedItems,
  actionsDisabled,
  acceptingId,
  decliningId,
  blockingId,
  onAcceptGroup,
  onDeclineGroup,
  onBlockGroup,
  t,
}: {
  groupedItems: ConsentRequestGroup<PendingCustomerLinkRequestDto>[];
  actionsDisabled: boolean;
  acceptingId: string | null;
  decliningId: string | null;
  blockingId: string | null;
  onAcceptGroup: (group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) => void;
  onDeclineGroup: (group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) => void;
  onBlockGroup: (group: ConsentRequestGroup<PendingCustomerLinkRequestDto>) => void;
  t: (key: MessageKey) => string;
}) {
  if (groupedItems.length === 0) {
    return (
      <div className="px-[var(--personal-chrome-inline,0.75rem)]">
        <EmptyState
          appearance="clean"
          align="center"
          icon={<Users aria-hidden />}
          title={t("personal.customerLinks.emptyTitle")}
          detail={t("personal.customerLinks.emptyDetail")}
        />
      </div>
    );
  }

  return (
    <div className="linked-merchants-records__list">
      <p className="m-0 px-[var(--personal-chrome-inline,0.75rem)] pb-2 text-[0.75rem] font-medium text-muted-foreground">
        {t("personal.customerLinks.acceptHint")}
      </p>
      <ExitsCleanList data-testid="customer-links-pending-list">
        <ExitsCleanListSummary
          icon={Store}
          countLabel={
            groupedItems.length === 1
              ? t("personal.customerLinks.summaryCountOne")
              : t("personal.customerLinks.summaryCountOther").replace(
                  "{count}",
                  String(groupedItems.length),
                )
          }
        />
        <ExitsCleanListRows>
          {groupedItems.map((group) => {
            const request = group.primary;
            const storeName = personalStoreDisplayName(request.organizationDisplayName);
            const isAccepting = group.items.some((item) => acceptingId === item.id);
            const isDeclining = group.items.some((item) => decliningId === item.id);
            const isBlocking = group.items.some((item) => blockingId === item.id);
            return (
              <ExitsCleanListRow
                key={group.key}
                data-testid={`customer-link-request-${request.id}`}
              >
                <RequestAvatar name={storeName} />
                <ExitsCleanListRowMain
                  title={storeName}
                  meta={
                    <span
                      className="linked-merchants-row-meta"
                      data-busy={isAccepting || isDeclining || isBlocking ? "true" : "false"}
                    >
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__status">
                        <Badge tone="warning" appearance="soft" size="xs">
                          {t("personal.customerLinks.statusPending")}
                        </Badge>
                        {group.duplicateCount > 1 ? (
                          <Badge tone="info" appearance="soft" size="xs">
                            {t("personal.customerLinks.duplicateCount").replace(
                              "{count}",
                              String(group.duplicateCount),
                            )}
                          </Badge>
                        ) : null}
                      </span>
                      <span className="linked-merchants-row-meta__line">
                        {t("personal.customerLinks.cardPrompt")}
                      </span>
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                        <CalendarClock className="size-3.5 shrink-0" aria-hidden />
                        {t("personal.customerLinks.requestedAt")}{" "}
                        {formatCleanListDate(request.createdAtUtc)}
                      </span>
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                        <Hourglass className="size-3.5 shrink-0" aria-hidden />
                        {t("personal.customerLinks.expiresAt")}{" "}
                        {formatCleanListDate(request.expiresAtUtc)}
                      </span>
                      <span className="linked-merchants-row-meta__line mt-1 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="solid"
                          tone="primary"
                          size="sm"
                          disabled={actionsDisabled}
                          className="gap-1.5"
                          data-testid={`customer-link-accept-${request.id}`}
                          onClick={() => void onAcceptGroup(group)}
                        >
                          {isAccepting ? (
                            <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
                          ) : (
                            <Check className="size-3.5 shrink-0" aria-hidden />
                          )}
                          {t("personal.customerLinks.accept")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          tone="neutral"
                          size="sm"
                          disabled={actionsDisabled}
                          className="gap-1.5"
                          data-testid={`customer-link-decline-${request.id}`}
                          onClick={() => void onDeclineGroup(group)}
                        >
                          {isDeclining ? (
                            <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
                          ) : (
                            <X className="size-3.5 shrink-0" aria-hidden />
                          )}
                          {t("personal.customerLinks.decline")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          tone="danger"
                          size="sm"
                          disabled={actionsDisabled}
                          className="gap-1.5"
                          data-testid={`customer-link-block-${request.id}`}
                          onClick={() => onBlockGroup(group)}
                        >
                          {isBlocking ? (
                            <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
                          ) : (
                            <Ban className="size-3.5 shrink-0" aria-hidden />
                          )}
                          {t("personal.customerLinks.blockBusiness")}
                        </Button>
                      </span>
                    </span>
                  }
                />
              </ExitsCleanListRow>
            );
          })}
        </ExitsCleanListRows>
      </ExitsCleanList>
    </div>
  );
}

function HistoryTabContent({
  items,
  t,
}: {
  items: PendingCustomerLinkRequestDto[];
  t: (key: MessageKey) => string;
}) {
  if (items.length === 0) {
    return (
      <div className="px-[var(--personal-chrome-inline,0.75rem)]">
        <EmptyState
          appearance="clean"
          align="center"
          icon={<Users aria-hidden />}
          title={t("personal.customerLinks.historyEmptyTitle")}
          detail={t("personal.customerLinks.historyEmptyDetail")}
        />
      </div>
    );
  }

  return (
    <div className="linked-merchants-records__list">
      <ExitsCleanList data-testid="customer-links-history-list">
        <ExitsCleanListSummary
          icon={Store}
          countLabel={
            items.length === 1
              ? t("personal.customerLinks.summaryCountOne")
              : t("personal.customerLinks.summaryCountOther").replace(
                  "{count}",
                  String(items.length),
                )
          }
        />
        <ExitsCleanListRows>
          {items.map((request) => {
            const storeName = personalStoreDisplayName(request.organizationDisplayName);
            return (
              <ExitsCleanListRow
                key={request.id}
                data-testid={`customer-link-history-${request.id}`}
              >
                <RequestAvatar name={storeName} />
                <ExitsCleanListRowMain
                  title={storeName}
                  meta={
                    <span className="linked-merchants-row-meta">
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__status">
                        <Badge tone={statusTone(request.status)} appearance="soft" size="xs">
                          {t(statusLabelKey(request.status))}
                        </Badge>
                      </span>
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                        <CalendarClock className="size-3.5 shrink-0" aria-hidden />
                        {t("personal.customerLinks.requestedAt")}{" "}
                        {formatCleanListDate(request.createdAtUtc)}
                      </span>
                      <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                        <Hourglass className="size-3.5 shrink-0" aria-hidden />
                        {t("personal.customerLinks.expiresAt")}{" "}
                        {formatCleanListDate(request.expiresAtUtc)}
                      </span>
                    </span>
                  }
                />
                <ExitsCleanListRowTrailing>
                  <Store className="size-4 text-muted-foreground" aria-hidden />
                </ExitsCleanListRowTrailing>
              </ExitsCleanListRow>
            );
          })}
        </ExitsCleanListRows>
      </ExitsCleanList>
    </div>
  );
}
