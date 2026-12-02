import { useMemo, useState } from "react";
import { ChevronRight, HandCoins, Loader2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PlatformApiError } from "@/api/platform/platform-http";
import type { PersonalConnectionRequestDto } from "@/api/platform/personal-types";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { Notice } from "@/components/exits/Notice";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { StatusChip } from "@/components/exits/StatusChip";
import { BackgroundRefreshIndicator } from "@/components/exits/loading/BackgroundRefreshIndicator";
import { PageSkeleton } from "@/components/exits/loading/PageSkeleton";
import { Button } from "@/components/shadcn/button";
import {
  cascadeResolveSiblingRequests,
  groupByKey,
  type ConsentRequestGroup,
  siblingRequestIds,
  sortByNewestUtc,
} from "@/features/personal/consent-request-groups";
import {
  useAcceptConnectionMutation,
  useDeclineConnectionMutation,
  usePersonalConnectionRequestsQuery,
  usePersonalContactsQuery,
  useRevokeConnectionMutation,
} from "@/features/personal/people-queries";
import { formatShortDate, isPendingConnectionRequest } from "@/features/personal/people-status";
import { useConsentActionGuard } from "@/features/personal/useConsentActionGuard";
import { SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX } from "@/features/ui-standards/segmented-control-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import "@/features/personal/connection-requests.css";
import "@/features/personal/personal-notifications-ui.css";

type RequestGroup = ConsentRequestGroup<PersonalConnectionRequestDto>;
type InboxTab = "incoming" | "outgoing";
type PendingConfirm =
  | { kind: "decline"; group: RequestGroup }
  | { kind: "revoke"; group: RequestGroup }
  | null;

export function InvitationsPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<InboxTab>("incoming");
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);

  const connectionsQuery = usePersonalConnectionRequestsQuery();
  const contactsQuery = usePersonalContactsQuery();
  const acceptMutation = useAcceptConnectionMutation();
  const declineMutation = useDeclineConnectionMutation();
  const revokeMutation = useRevokeConnectionMutation();

  const busy =
    acceptMutation.isPending || declineMutation.isPending || revokeMutation.isPending;
  const { actionsDisabled, cooledDown, noteActionError, noteActionSuccess } =
    useConsentActionGuard(busy);

  const acceptingId = acceptMutation.isPending ? acceptMutation.variables : null;
  const decliningId = declineMutation.isPending ? declineMutation.variables : null;
  const revokingId = revokeMutation.isPending ? revokeMutation.variables : null;

  const cancelProps = buttonPropsFromActionPreset("cancel");
  const acceptProps = buttonPropsFromActionPreset("save");

  const contactsByIdentity = useMemo(() => {
    const map = new Map<string, { displayName: string; id: string; publicUserId?: string | null }>();
    for (const contact of contactsQuery.data ?? []) {
      if (contact.resolvedUserIdentityId) {
        map.set(contact.resolvedUserIdentityId, {
          id: contact.id,
          displayName: contact.displayName,
          publicUserId: contact.resolvedPublicUserId,
        });
      }
    }
    return map;
  }, [contactsQuery.data]);

  const { receivedGroups, sentGroups } = useMemo(() => {
    const list = connectionsQuery.data ?? [];
    const pending = list.filter(isPendingConnectionRequest);
    const received = pending.filter((item) => item.direction.toLowerCase() === "received");
    const sent = pending.filter((item) => item.direction.toLowerCase() === "sent");
    const sortNewest = sortByNewestUtc(
      (item: (typeof pending)[number]) => item.createdAtUtc,
    );

    return {
      receivedGroups: groupByKey(received, (item) => item.requesterUserIdentityId, sortNewest),
      sentGroups: groupByKey(sent, (item) => item.targetUserIdentityId, sortNewest),
    };
  }, [connectionsQuery.data]);

  async function onAcceptGroup(group: RequestGroup) {
    setActionError(null);
    const primaryId = group.primary.id;
    const siblings = siblingRequestIds(primaryId, group.items);

    try {
      await acceptMutation.mutateAsync(primaryId);
      await cascadeResolveSiblingRequests(siblings, (requestId) =>
        declineMutation.mutateAsync(requestId),
      );
      noteActionSuccess();
    } catch (err) {
      noteActionError(err);
      setActionError(err instanceof Error ? err.message : t("error.body"));
    }
  }

  async function onDeclineGroup(group: RequestGroup) {
    setActionError(null);
    try {
      for (const request of group.items) {
        await declineMutation.mutateAsync(request.id);
      }
      noteActionSuccess();
    } catch (err) {
      noteActionError(err);
      setActionError(err instanceof Error ? err.message : t("error.body"));
    }
  }

  async function onRevokeGroup(group: RequestGroup) {
    setActionError(null);
    try {
      for (const request of group.items) {
        await revokeMutation.mutateAsync(request.id);
      }
      noteActionSuccess();
    } catch (err) {
      noteActionError(err);
      setActionError(err instanceof Error ? err.message : t("error.body"));
    }
  }

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("invitations.title")}
      description={t("invitations.lede")}
      titleTestId="invitations-page-title"
      backTo="/personal/people"
      backLabel={t("people.backToList")}
      backTestId="page-header-back-invitations"
    />
  );

  if (connectionsQuery.isLoading && !connectionsQuery.data) {
    return (
      <div
        className="connection-requests-page personal-page invitations-page exits-page flex w-full min-w-0 flex-col"
        data-design="premium-balanced"
        data-migrated-route="personal-connection-requests"
      >
        {pageHeader}
        <PageSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (connectionsQuery.error) {
    const err = connectionsQuery.error;
    return (
      <div
        className="connection-requests-page personal-page invitations-page exits-page flex w-full min-w-0 flex-col"
        data-design="premium-balanced"
        data-migrated-route="personal-connection-requests"
      >
        {pageHeader}
        <ErrorState
          title={t("error.title")}
          detail={err instanceof PlatformApiError ? err.message : t("error.body")}
          error={err}
        />
      </div>
    );
  }

  const incomingCount = receivedGroups.length;
  const outgoingCount = sentGroups.length;
  const activeGroups = tab === "incoming" ? receivedGroups : sentGroups;

  return (
    <section
      className="connection-requests-page personal-page invitations-page exits-page flex w-full min-w-0 flex-col"
      data-testid="invitations-page"
      data-design="premium-balanced"
      data-migrated-route="personal-connection-requests"
    >
      {pageHeader}

      {(connectionsQuery.isFetching || contactsQuery.isFetching) && connectionsQuery.data ? (
        <BackgroundRefreshIndicator active label={t("loading.updating")} />
      ) : null}

      {!cooledDown ? (
        <p className="m-0 text-sm text-muted-foreground" role="status">
          {t("personal.consentAction.waitCooldown")}
        </p>
      ) : null}

      {actionError ? <Notice tone="danger">{actionError}</Notice> : null}

      <div
        className="connection-requests__segments flex w-full justify-center"
        data-testid="invitations-tabs"
      >
        <ExitsSegmentedControl
          label={t("invitations.title")}
          hideLabel
          appearance="solid"
          shape="pill"
          size="md"
          fitContent
          overflowChevrons={false}
          minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX}
          value={tab}
          onChange={setTab}
          options={[
            {
              value: "incoming",
              label: t("invitations.incoming"),
              count: incomingCount,
              testId: "invitations-tab-incoming",
            },
            {
              value: "outgoing",
              label: t("invitations.outgoing"),
              count: outgoingCount,
              testId: "invitations-tab-outgoing",
            },
          ]}
        />
      </div>

      <div
        data-testid={tab === "incoming" ? "invitations-received" : "invitations-sent"}
      >
        {activeGroups.length === 0 ? (
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-notifications-empty"
            icon={<Users strokeWidth={1.75} aria-hidden />}
            title={
              tab === "incoming" ? t("invitations.emptyTitle") : t("invitations.sentEmptyTitle")
            }
            detail={tab === "incoming" ? t("invitations.emptyBody") : t("invitations.sentEmpty")}
            testId={
              tab === "incoming"
                ? "invitations-received-empty"
                : "invitations-sent-empty"
            }
          />
        ) : (
          <ExitsCleanList
            ownInlineInset={false}
            data-testid={
              tab === "incoming"
                ? "invitations-received-list"
                : "invitations-sent-list"
            }
          >
            <ExitsCleanListRows>
              {tab === "incoming"
                ? receivedGroups.map((group) => {
                    const request = group.primary;
                    const isAccepting = group.items.some((item) => acceptingId === item.id);
                    const isDeclining = group.items.some((item) => decliningId === item.id);
                    const displayName = request.requesterDisplayName;
                    return (
                      <ExitsCleanListRow
                        key={group.key}
                        className="flex w-full flex-col gap-2"
                        data-testid={`connection-request-${request.id}`}
                      >
                        <div className="flex w-full min-w-0 items-start gap-3">
                          <PersonAvatar
                            name={displayName}
                            size="directory"
                            soft
                            className="exits-clean-list__avatar"
                          />
                          <ExitsCleanListRowMain
                            title={
                              request.requesterContactId ? (
                                <Link
                                  to={`/personal/people/${request.requesterContactId}`}
                                  className="no-underline"
                                >
                                  {displayName}
                                </Link>
                              ) : (
                                displayName
                              )
                            }
                            meta={
                              <div className="flex flex-col gap-1.5">
                                <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                                  {t("invitations.connectionRequestBody")}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <StatusChip tone="warning" appearance="soft">
                                    {t("people.status.requestReceived")}
                                  </StatusChip>
                                  {group.duplicateCount > 1 ? (
                                    <StatusChip tone="neutral" appearance="soft">
                                      {t("invitations.duplicateCount").replace(
                                        "{count}",
                                        String(group.duplicateCount),
                                      )}
                                    </StatusChip>
                                  ) : null}
                                </div>
                                <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                                  {t("invitations.requestedAt")}:{" "}
                                  {formatShortDate(request.createdAtUtc)}
                                </p>
                              </div>
                            }
                          />
                        </div>
                        <ExitsCleanListRowTrailing className="grid w-full min-w-[14rem] grid-cols-2 gap-2">
                          <Button
                            type="button"
                            variant={cancelProps?.variant ?? "outline"}
                            tone="danger"
                            size="sm"
                            shape="auto"
                            disabled={actionsDisabled}
                            onClick={() => setPendingConfirm({ kind: "decline", group })}
                          >
                            {isDeclining ? (
                              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                            ) : null}
                            {t("invitations.decline")}
                          </Button>
                          <Button
                            type="button"
                            variant={acceptProps?.variant ?? "solid"}
                            tone={acceptProps?.tone ?? "primary"}
                            size="sm"
                            shape="auto"
                            disabled={actionsDisabled}
                            onClick={() => void onAcceptGroup(group)}
                          >
                            {isAccepting ? (
                              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                            ) : null}
                            {t("invitations.accept")}
                          </Button>
                        </ExitsCleanListRowTrailing>
                      </ExitsCleanListRow>
                    );
                  })
                : sentGroups.map((group) => {
                    const request = group.primary;
                    const targetContact = contactsByIdentity.get(request.targetUserIdentityId);
                    const isRevoking = group.items.some((item) => revokingId === item.id);
                    const displayName =
                      targetContact?.displayName ??
                      request.targetPublicUserId ??
                      t("invitations.someone");
                    return (
                      <ExitsCleanListRow
                        key={group.key}
                        className="flex w-full flex-col gap-2"
                        data-testid={`connection-request-${request.id}`}
                      >
                        <div className="flex w-full min-w-0 items-start gap-3">
                          <PersonAvatar
                            name={displayName}
                            size="directory"
                            soft
                            className="exits-clean-list__avatar"
                          />
                          <ExitsCleanListRowMain
                            title={
                              targetContact ? (
                                <Link
                                  to={`/personal/people/${targetContact.id}`}
                                  className="no-underline"
                                >
                                  {displayName}
                                </Link>
                              ) : (
                                displayName
                              )
                            }
                            meta={
                              <div className="flex flex-col gap-1.5">
                                <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                                  {t("invitations.waitingResponse")}
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <StatusChip tone="info" appearance="soft">
                                    {t("people.status.requestSent")}
                                  </StatusChip>
                                  {group.duplicateCount > 1 ? (
                                    <StatusChip tone="neutral" appearance="soft">
                                      {t("invitations.duplicateCountSent").replace(
                                        "{count}",
                                        String(group.duplicateCount),
                                      )}
                                    </StatusChip>
                                  ) : null}
                                </div>
                                <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                                  {t("invitations.requestedAt")}:{" "}
                                  {formatShortDate(request.createdAtUtc)}
                                </p>
                              </div>
                            }
                          />
                        </div>
                        <ExitsCleanListRowTrailing className="flex w-full justify-end">
                          <Button
                            type="button"
                            variant={cancelProps?.variant ?? "outline"}
                            tone="danger"
                            size="sm"
                            shape="auto"
                            disabled={actionsDisabled}
                            onClick={() => setPendingConfirm({ kind: "revoke", group })}
                          >
                            {isRevoking ? (
                              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                            ) : null}
                            {t("people.detail.cancelRequest")}
                          </Button>
                        </ExitsCleanListRowTrailing>
                      </ExitsCleanListRow>
                    );
                  })}
            </ExitsCleanListRows>
          </ExitsCleanList>
        )}
      </div>

      <div className="connection-requests__footer">
        <Link
          to="/personal/utang/invitations"
          className="connection-requests__footer-link"
          data-testid="invitations-open-utang"
        >
          <span className="connection-requests__footer-icon" aria-hidden>
            <HandCoins strokeWidth={2.25} />
          </span>
          <span className="connection-requests__footer-label">
            {t("invitations.openUtangInvites")}
          </span>
          <ChevronRight
            className="connection-requests__footer-chevron"
            aria-hidden
            strokeWidth={2.25}
          />
        </Link>
      </div>

      <ExitsConfirmDialog
        open={pendingConfirm?.kind === "decline"}
        onOpenChange={(next) => {
          if (!next) {
            setPendingConfirm(null);
          }
        }}
        variant="danger"
        title={t("invitations.declineConfirmTitle")}
        description={t("invitations.declineConfirmBody")}
        confirmLabel={t("invitations.decline")}
        cancelLabel={t("people.add.cancel")}
        pending={declineMutation.isPending}
        onConfirm={() => {
          const group = pendingConfirm?.kind === "decline" ? pendingConfirm.group : null;
          setPendingConfirm(null);
          if (group) {
            void onDeclineGroup(group);
          }
        }}
        data-testid="invitations-decline-confirm"
      />

      <ExitsConfirmDialog
        open={pendingConfirm?.kind === "revoke"}
        onOpenChange={(next) => {
          if (!next) {
            setPendingConfirm(null);
          }
        }}
        variant="warning"
        title={t("invitations.revokeConfirmTitle")}
        description={t("invitations.revokeConfirmBody")}
        confirmLabel={t("people.detail.cancelRequest")}
        cancelLabel={t("people.add.cancel")}
        pending={revokeMutation.isPending}
        onConfirm={() => {
          const group = pendingConfirm?.kind === "revoke" ? pendingConfirm.group : null;
          setPendingConfirm(null);
          if (group) {
            void onRevokeGroup(group);
          }
        }}
        data-testid="invitations-revoke-confirm"
      />
    </section>
  );
}
