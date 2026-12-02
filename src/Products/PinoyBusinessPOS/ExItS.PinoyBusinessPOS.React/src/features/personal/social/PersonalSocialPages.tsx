import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  BellPlus,
  BellRing,
  Check,
  CheckCheck,
  ChevronRight,
  Mail,
  Send,
  Store,
  UserRoundCheck,
  Users,
  X,
} from "lucide-react";
import {
  acceptPersonalUtangInvitation,
  acceptPersonalUtangInvitationById,
  cancelPersonalReminder,
  createRelationshipReminder,
  declinePersonalUtangInvitation,
  declinePersonalUtangInvitationById,
  listPersonalNotifications,
  listPersonalUtangInvitations,
  listRelationshipReminders,
  markPersonalNotificationRead,
  resendPersonalUtangInvitation,
  revokePersonalUtangInvitation,
  type PersonalUtangInvitationDto,
} from "@/api/platform/personal-social-client";
import { listPendingCustomerLinkRequests } from "@/api/platform/customer-link-requests-client";
import { listLinkedMerchants } from "@/api/platform/linked-merchants-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { LoadingState } from "@/components/exits/LoadingState";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { StatusChip, type StatusChipTone } from "@/components/exits/StatusChip";
import { UnderlineTabBar } from "@/components/exits/UnderlineTabBar";
import { Button } from "@/components/shadcn/button";
import {
  localizePersonalNotification,
  PERSONAL_NOTIFICATIONS_QUERY_KEY,
  resolveCustomerLinkNotificationState,
} from "@/features/personal/personal-notifications";
import {
  peekNotificationsReturnTo,
  resolveNotificationsReturnTo,
} from "@/features/personal/notifications-return";
import { SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX } from "@/features/ui-standards/segmented-control-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import { useSession } from "@/session/SessionProvider";
import { cn } from "@/lib/cn";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import "@/features/personal/personal-notifications-ui.css";

type InviteInboxTab = "received" | "sent";

function utangInviteStatusTone(status: string): StatusChipTone {
  const normalized = status.trim().toLowerCase();
  if (normalized === "pending") return "warning";
  if (normalized === "accepted") return "success";
  if (normalized === "declined" || normalized === "revoked" || normalized === "expired") {
    return "danger";
  }
  return "neutral";
}

export function splitUtangInvitations(
  invites: readonly PersonalUtangInvitationDto[],
  userId: string | null | undefined,
): { received: PersonalUtangInvitationDto[]; sent: PersonalUtangInvitationDto[] } {
  const me = userId?.trim().toLowerCase() ?? "";
  const sent = invites.filter(
    (invite) => invite.invitedByUserIdentityId.toLowerCase() === me && me.length > 0,
  );
  const received = invites.filter(
    (invite) => invite.invitedByUserIdentityId.toLowerCase() !== me || me.length === 0,
  );
  return { received, sent };
}

export function PersonalInvitationsPage() {
  const { t } = useI18n();
  const { session } = useSession();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<InviteInboxTab>("received");
  const query = useQuery({
    queryKey: ["personal", "utang", "invitations"],
    queryFn: ({ signal }) => listPersonalUtangInvitations(signal),
  });

  const resend = useMutation({
    mutationFn: (id: string) => resendPersonalUtangInvitation(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["personal", "utang", "invitations"] });
    },
  });
  const revoke = useMutation({
    mutationFn: (id: string) => revokePersonalUtangInvitation(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["personal", "utang", "invitations"] });
    },
  });
  const accept = useMutation({
    mutationFn: (id: string) => acceptPersonalUtangInvitationById(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["personal", "utang", "invitations"] });
    },
  });
  const decline = useMutation({
    mutationFn: (id: string) => declinePersonalUtangInvitationById(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["personal", "utang", "invitations"] });
    },
  });

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("personal.social.invitationsTitle")}
      description={t("personal.social.invitationsLede")}
      backTo={personalPageBackNav.more.to}
      backLabel={t(personalPageBackNav.more.labelKey)}
      backTestId="page-header-back-utang-invitations"
    />
  );

  if (query.isPending) {
    return (
      <div
        className="personal-page exits-page flex min-w-0 flex-col gap-3"
        data-testid="personal-invitations-page"
        data-design="premium-balanced"
        data-migrated-route="personal-utang-invitations"
      >
        {pageHeader}
        <LoadingSkeleton />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div
        className="personal-page exits-page flex min-w-0 flex-col gap-3"
        data-testid="personal-invitations-page"
        data-design="premium-balanced"
        data-migrated-route="personal-utang-invitations"
      >
        {pageHeader}
        <ErrorState
          title={t("personal.social.loadErrorTitle")}
          detail={t("personal.social.loadErrorDetail")}
        />
      </div>
    );
  }

  const { received, sent } = splitUtangInvitations(query.data, session?.userId);
  const busy = accept.isPending || decline.isPending || resend.isPending || revoke.isPending;
  const active = tab === "received" ? received : sent;

  function renderInvite(invite: PersonalUtangInvitationDto, kind: InviteInboxTab) {
    const identity =
      invite.inviteTargetEmailMasked?.trim() || t("personal.social.inviteNoEmail");
    const statusTone =
      kind === "sent" && invite.status === "Pending"
        ? ("info" as const)
        : utangInviteStatusTone(invite.status);

    return (
      <ExitsCleanListRow
        key={invite.id}
        className="flex w-full flex-col gap-2"
        data-testid={`utang-invite-${invite.id}`}
      >
        <div className="flex w-full min-w-0 items-start gap-3">
          <PersonAvatar name={identity} size="directory" soft className="exits-clean-list__avatar" />
          <ExitsCleanListRowMain
            title={identity}
            meta={
              <div className="flex flex-col gap-1.5">
                <StatusChip tone={statusTone} appearance="soft">
                  {invite.status}
                </StatusChip>
              </div>
            }
          />
        </div>
        {invite.status === "Pending" && kind === "received" ? (
          <ExitsCleanListRowTrailing className="grid w-full min-w-[14rem] grid-cols-2 gap-2">
            <Button
              type="button"
              variant="solid"
              tone="primary"
              size="sm"
              shape="auto"
              className="w-full"
              disabled={busy}
              data-testid={`utang-invite-accept-${invite.id}`}
              onClick={() => accept.mutate(invite.id)}
            >
              <Check className="size-4 shrink-0" aria-hidden />
              {t("personal.social.accept")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              tone="danger"
              size="sm"
              shape="auto"
              className="w-full"
              disabled={busy}
              data-testid={`utang-invite-decline-${invite.id}`}
              onClick={() => decline.mutate(invite.id)}
            >
              <X className="size-4 shrink-0" aria-hidden />
              {t("personal.social.decline")}
            </Button>
          </ExitsCleanListRowTrailing>
        ) : null}
        {invite.status === "Pending" && kind === "sent" ? (
          <ExitsCleanListRowTrailing className="grid w-full min-w-[14rem] grid-cols-2 gap-2">
            <Button
              type="button"
              variant="solid"
              tone="primary"
              size="sm"
              shape="auto"
              className="w-full"
              disabled={busy}
              data-testid={`utang-invite-resend-${invite.id}`}
              onClick={() => resend.mutate(invite.id)}
            >
              <Send className="size-4 shrink-0" aria-hidden />
              {t("personal.social.resend")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              tone="danger"
              size="sm"
              shape="auto"
              className="w-full"
              disabled={busy}
              data-testid={`utang-invite-revoke-${invite.id}`}
              onClick={() => revoke.mutate(invite.id)}
            >
              <Ban className="size-4 shrink-0" aria-hidden />
              {t("personal.social.revoke")}
            </Button>
          </ExitsCleanListRowTrailing>
        ) : null}
      </ExitsCleanListRow>
    );
  }

  return (
    <div
      className="personal-page exits-page flex min-w-0 flex-col gap-3"
      data-testid="personal-invitations-page"
      data-design="premium-balanced"
      data-migrated-route="personal-utang-invitations"
    >
      {pageHeader}

      <div
        className="flex w-full justify-center"
        data-testid="utang-invitations-tabs"
      >
        <ExitsSegmentedControl
          label={t("personal.social.invitationsTitle")}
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
              value: "received",
              label: t("invitations.received"),
              count: received.length,
              testId: "utang-invitations-tab-received",
            },
            {
              value: "sent",
              label: t("invitations.sent"),
              count: sent.length,
              testId: "utang-invitations-tab-sent",
            },
          ]}
        />
      </div>

      <div
        data-testid={
          tab === "received" ? "utang-invitations-received" : "utang-invitations-sent"
        }
      >
        {active.length === 0 ? (
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-notifications-empty"
            icon={<Mail strokeWidth={1.75} aria-hidden />}
            title={
              tab === "received"
                ? t("personal.social.invitationsReceivedEmptyTitle")
                : t("personal.social.invitationsSentEmptyTitle")
            }
            detail={
              tab === "received"
                ? t("personal.social.invitationsReceivedEmptyDetail")
                : t("personal.social.invitationsSentEmptyDetail")
            }
            testId={
              tab === "received"
                ? "utang-invitations-received-empty"
                : "utang-invitations-sent-empty"
            }
          />
        ) : (
          <ExitsCleanList
            ownInlineInset={false}
            data-testid={
              tab === "received"
                ? "utang-invitations-received-list"
                : "utang-invitations-sent-list"
            }
          >
            <ExitsCleanListRows>
              {active.map((invite) => renderInvite(invite, tab))}
            </ExitsCleanListRows>
          </ExitsCleanList>
        )}
      </div>
    </div>
  );
}

export function PersonalUtangInviteAcceptPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const [message, setMessage] = useState<string | null>(null);

  const accept = useMutation({
    mutationFn: () => acceptPersonalUtangInvitation(token),
    onSuccess: () => setMessage(t("personal.social.acceptSuccess")),
    onError: (error) =>
      setMessage(
        error instanceof PlatformApiError ? error.message : t("personal.social.acceptFailed"),
      ),
  });
  const decline = useMutation({
    mutationFn: () => declinePersonalUtangInvitation(token),
    onSuccess: () => setMessage(t("personal.social.declineSuccess")),
    onError: (error) =>
      setMessage(
        error instanceof PlatformApiError ? error.message : t("personal.social.declineFailed"),
      ),
  });

  return (
    <div
      className="personal-page exits-page flex w-full min-w-0 flex-col gap-3"
      data-testid="utang-invite-accept"
      data-design="premium-balanced"
      data-migrated-route="personal-utang-invitation-accept"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.social.acceptTitle")}
        description={t("personal.social.acceptLede")}
        backTo={personalPageBackNav.home.to}
        backLabel={t(personalPageBackNav.home.labelKey)}
        backTestId="page-header-back-utang-invite-accept"
      />
      {!token ? (
        <ErrorState
          title={t("personal.social.missingTokenTitle")}
          detail={t("personal.social.missingTokenDetail")}
        />
      ) : (
        <section className="catalog-form-section exits-animate-panel personal-section flex flex-col gap-3">
          <h2 className="catalog-form-section__title">{t("personal.social.acceptTitle")}</h2>
          <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 sm:max-w-md">
            <Button
              type="button"
              variant="solid"
              tone="primary"
              shape="auto"
              className="w-full"
              disabled={accept.isPending || decline.isPending}
              onClick={() => accept.mutate()}
              data-testid="utang-invite-accept-btn"
            >
              <Check className="size-4 shrink-0" aria-hidden />
              {t("personal.social.accept")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              tone="danger"
              shape="auto"
              className="w-full"
              disabled={accept.isPending || decline.isPending}
              onClick={() => decline.mutate()}
              data-testid="utang-invite-decline-btn"
            >
              <X className="size-4 shrink-0" aria-hidden />
              {t("personal.social.decline")}
            </Button>
          </div>
        </section>
      )}
      {message ? (
        <p className="m-0 text-[length:var(--exits-text-sm)]" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

export function PersonalNotificationsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"unread" | "all">("unread");
  const [leaving, setLeaving] = useState(false);
  const query = useQuery({
    queryKey: PERSONAL_NOTIFICATIONS_QUERY_KEY,
    queryFn: ({ signal }) => listPersonalNotifications(signal),
  });
  const pendingLinksQuery = useQuery({
    queryKey: ["personal", "customer-link-requests"],
    queryFn: ({ signal }) => listPendingCustomerLinkRequests(signal),
  });
  const linkedMerchantsQuery = useQuery({
    queryKey: ["personal", "linked-merchants"],
    queryFn: ({ signal }) => listLinkedMerchants(1, 50, signal),
  });
  const markRead = useMutation({
    mutationFn: (id: string) => markPersonalNotificationRead(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PERSONAL_NOTIFICATIONS_QUERY_KEY });
    },
  });

  function leaveNotifications() {
    if (leaving) {
      return;
    }
    setLeaving(true);
    try {
      const returnContext = resolveNotificationsReturnTo(location.state);
      const returnTo = returnContext?.returnTo;
      if (returnTo?.startsWith("/personal")) {
        navigate(returnTo, { replace: true });
        return;
      }
      navigate("/personal/home", { replace: true });
    } finally {
      setLeaving(false);
    }
  }

  const returnContext = peekNotificationsReturnTo(location.state);
  const backTo =
    returnContext?.returnTo?.startsWith("/personal") === true
      ? returnContext.returnTo
      : "/personal";

  const closeButton = (
    <button
      type="button"
      className="page-header__info notifications-page__close"
      data-testid="notifications-close"
      aria-label={t("personal.social.notificationsClose")}
      disabled={leaving}
      onClick={leaveNotifications}
    >
      <X className="size-4 shrink-0" aria-hidden />
    </button>
  );

  if (query.isPending) {
    return <LoadingState label={t("loading.label")} />;
  }
  if (query.isError) {
    return (
      <div className="personal-page notifications-page exits-page flex min-w-0 flex-col gap-3">
        <PageHeader
          title={t("personal.social.notificationsTitle")}
          description={t("personal.social.notificationsLede")}
          backTo={backTo}
          backLabel={t("personal.nav.home")}
          backTestId="page-header-back-notifications"
          trailing={closeButton}
        />
        <ErrorState
          title={t("personal.social.loadErrorTitle")}
          detail={t("personal.social.loadErrorDetail")}
        />
      </div>
    );
  }

  const items = query.data;
  const visible = tab === "unread" ? items.filter((item) => !item.isRead) : items;
  const pendingLinks = pendingLinksQuery.data ?? [];
  const linkedMerchants = linkedMerchantsQuery.data?.items ?? [];

  return (
    <div
      className="personal-page notifications-page exits-page flex min-w-0 flex-col gap-3"
      data-testid="personal-notifications-page"
    >
      <PageHeader
        title={t("personal.social.notificationsTitle")}
        description={t("personal.social.notificationsLede")}
        backTo={backTo}
        backLabel={t("personal.nav.home")}
        backTestId="page-header-back-notifications"
        trailing={closeButton}
      />

      <div className="exits-animate-toolbar">
        <UnderlineTabBar
          items={[
            {
              key: "unread",
              label: t("personal.social.tabUnread"),
              testId: "notifications-tab-unread",
            },
            {
              key: "all",
              label: t("personal.social.tabAll"),
              testId: "notifications-tab-all",
            },
          ]}
          activeKey={tab}
          onChange={(key) => setTab(key as "unread" | "all")}
          ariaLabel={t("personal.social.notificationsTitle")}
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
              align="center"
              icon={<Users className="size-5" strokeWidth={1.75} />}
          title={
            tab === "unread"
              ? t("personal.social.unreadEmptyTitle")
              : t("personal.social.notificationsEmptyTitle")
          }
          detail={
            tab === "unread"
              ? t("personal.social.unreadEmptyDetail")
              : t("personal.social.notificationsEmptyDetail")
          }
        />
      ) : (
        <ul className="exits-list m-0 grid list-none gap-2 p-0" data-testid="notifications-list">
          {visible.map((item) => {
            const localized = localizePersonalNotification(item, t);
            const isCustomerLink =
              item.relatedType.localeCompare("CustomerLinkRequest", undefined, {
                sensitivity: "accent",
              }) === 0;
            const isTodo =
              item.relatedType.localeCompare("PersonalTodo", undefined, {
                sensitivity: "accent",
              }) === 0
              && Boolean(item.relatedId);
            const isUtang =
              item.relatedType.localeCompare("PersonalDebtRelationship", undefined, {
                sensitivity: "accent",
              }) === 0
              && Boolean(item.relatedId);
            const customerLinkState = isCustomerLink
              ? resolveCustomerLinkNotificationState(
                  item.relatedId,
                  item.preview,
                  pendingLinks,
                  linkedMerchants,
                )
              : null;
            return (
              <li key={item.id}>
                <article
                  data-testid={`notification-row-${item.id}`}
                  data-read={item.isRead ? "true" : "false"}
                  data-customer-link-state={customerLinkState ?? undefined}
                  className={cn(
                    "exits-list__card notification-row",
                    !item.isRead && "notification-row--unread",
                  )}
                >
                  <div className="notification-row__main min-w-0">
                    <div className="notification-row__title-row">
                      <strong className="exits-list__name block min-w-0 truncate font-semibold">
                        {localized.title}
                      </strong>
                      {!item.isRead ? (
                        <StatusChip tone="warning">{t("personal.social.unread")}</StatusChip>
                      ) : null}
                      {customerLinkState === "pending" ? (
                        <StatusChip tone="warning">
                          {t("personal.customerLinks.statusPending")}
                        </StatusChip>
                      ) : null}
                      {customerLinkState === "accepted" ? (
                        <StatusChip tone="success">
                          {t("personal.customerLinks.statusAccepted")}
                        </StatusChip>
                      ) : null}
                      {customerLinkState === "declined" ? (
                        <StatusChip tone="danger">
                          {t("personal.customerLinks.statusDeclined")}
                        </StatusChip>
                      ) : null}
                    </div>
                    <p className="notification-row__preview mb-0 mt-1 text-[length:var(--exits-text-sm)] text-muted">
                      {localized.preview}
                    </p>
                    <p className="notification-row__meta mb-0 mt-1 text-[length:var(--exits-text-xs)] text-muted">
                      {new Date(item.createdAtUtc).toLocaleString()}
                    </p>
                  </div>
                  <div className="notification-row__actions">
                    {isCustomerLink && customerLinkState === "pending" ? (
                      <div className="flex w-full min-w-0 flex-col gap-1.5">
                        <Button
                          asChild
                          className="w-full"
                          data-testid="notification-open-customer-links"
                        >
                          <Link
                            to="/personal/customer-links"
                            onClick={() => {
                              if (!item.isRead) {
                                markRead.mutate(item.id);
                              }
                            }}
                          >
                            <UserRoundCheck className="size-4 shrink-0" aria-hidden />
                            {t("personal.social.openCustomerLink")}
                          </Link>
                        </Button>
                        <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                          {t("personal.social.openCustomerLinkHint")}
                        </p>
                      </div>
                    ) : null}
                    {isCustomerLink && customerLinkState === "accepted" ? (
                      <div className="flex w-full min-w-0 flex-col gap-1.5">
                        <Button asChild className="w-full" data-testid="notification-open-linked-stores">
                          <Link
                            to="/personal/linked-merchants"
                            onClick={() => {
                              if (!item.isRead) {
                                markRead.mutate(item.id);
                              }
                            }}
                          >
                            <Store className="size-4 shrink-0" aria-hidden />
                            {t("personal.social.openLinkedStores")}
                          </Link>
                        </Button>
                        <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                          {t("personal.social.customerLinkAcceptedHint")}
                        </p>
                      </div>
                    ) : null}
                    {isCustomerLink && customerLinkState === "declined" ? (
                      <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                        {t("personal.social.customerLinkDeclinedHint")}
                      </p>
                    ) : null}
                    {isCustomerLink && customerLinkState === "unknown" ? (
                      <div className="flex w-full min-w-0 flex-col gap-1.5">
                        <Button
                          asChild
                          className="w-full"
                          data-testid="notification-open-customer-links"
                        >
                          <Link
                            to="/personal/customer-links"
                            onClick={() => {
                              if (!item.isRead) {
                                markRead.mutate(item.id);
                              }
                            }}
                          >
                            <UserRoundCheck className="size-4 shrink-0" aria-hidden />
                            {t("personal.social.openCustomerLink")}
                          </Link>
                        </Button>
                      </div>
                    ) : null}
                    {isTodo ? (
                      <Button
                        asChild
                        data-testid="notification-open-todo"
                      >
                        <Link
                          to={`/personal/todo/${item.relatedId}`}
                          onClick={() => {
                            if (!item.isRead) {
                              markRead.mutate(item.id);
                            }
                          }}
                        >
                          <ChevronRight className="size-4 shrink-0" aria-hidden />
                          {t("personal.social.openTodo")}
                        </Link>
                      </Button>
                    ) : null}
                    {isUtang ? (
                      <Button
                        asChild
                        data-testid="notification-open-utang"
                      >
                        <Link
                          to={`/personal/utang/relationships/${item.relatedId}`}
                          onClick={() => {
                            if (!item.isRead) {
                              markRead.mutate(item.id);
                            }
                          }}
                        >
                          <ChevronRight className="size-4 shrink-0" aria-hidden />
                          {t("personal.social.openUtang")}
                        </Link>
                      </Button>
                    ) : null}
                    {!item.isRead ? (
                      <Button
                        type="button"
                        variant="ghost"
                        data-testid={`notification-mark-read-${item.id}`}
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(item.id)}
                      >
                        <CheckCheck className="size-4 shrink-0" aria-hidden />
                        {t("personal.social.markRead")}
                      </Button>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { PersonalMyQrPage } from "@/features/personal/social/PersonalMyQrPage";

export function RelationshipInviteReminderPanel({
  relationshipId,
  counterpartyName,
  canRemindThem,
}: {
  relationshipId: string;
  counterpartyName: string;
  canRemindThem: boolean;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [scheduledFor, setScheduledFor] = useState("");
  const remindersQuery = useQuery({
    queryKey: ["personal", "utang", "reminders", relationshipId],
    queryFn: ({ signal }) => listRelationshipReminders(relationshipId, signal),
  });
  const remindNameLabel = t("personal.social.remindName").replace("{name}", counterpartyName);

  const createReminder = useMutation({
    mutationFn: (audience: "Self" | "Counterparty") =>
      createRelationshipReminder(relationshipId, {
        scheduleType: "OneTime",
        scheduledForUtc: new Date(scheduledFor).toISOString(),
        message: null,
        audience,
      }),
    onSuccess: async () => {
      setScheduledFor("");
      setError(null);
      await queryClient.invalidateQueries({
        queryKey: ["personal", "utang", "reminders", relationshipId],
      });
    },
    onError: (err) =>
      setError(err instanceof PlatformApiError ? err.message : t("personal.social.reminderFailed")),
  });

  const cancel = useMutation({
    mutationFn: (id: string) => cancelPersonalReminder(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["personal", "utang", "reminders", relationshipId],
      });
    },
  });

  function toLocalInputValue(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function setPreset(kind: "hour" | "tomorrow") {
    const next = new Date();
    if (kind === "hour") {
      next.setHours(next.getHours() + 1);
    } else {
      next.setDate(next.getDate() + 1);
      next.setHours(9, 0, 0, 0);
    }
    setScheduledFor(toLocalInputValue(next));
    setError(null);
  }

  return (
    <div
      className="utang-reminders-dialog__panel flex flex-col gap-3"
      data-shell="premium"
      data-testid="utang-invite-reminder-panel"
    >
      <div id="utang-invite-reminder-body" className="flex flex-col gap-3">
          <form
            className="utang-reminders-dialog__form flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!scheduledFor) {
                setError(t("personal.social.reminderDateRequired"));
                return;
              }
              createReminder.mutate("Self");
            }}
          >
            <div className="utang-reminders-dialog__when-block flex min-w-0 flex-col gap-1 text-[length:var(--exits-text-sm)]">
              <span className="utang-reminders-dialog__label font-medium">
                {t("personal.social.reminderWhen")}
              </span>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <label className="min-w-0 flex-1 basis-[12rem]">
                  <span className="sr-only">{t("personal.social.reminderWhen")}</span>
                  <input
                    type="datetime-local"
                    className="utang-reminders-dialog__when w-full min-w-0 px-3"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    data-testid="utang-reminder-when"
                  />
                </label>
                <Button
                  type="button"
                  variant="outline"
                  className="utang-reminders-dialog__btn shrink-0"
                  data-testid="utang-reminder-preset-hour"
                  onClick={() => setPreset("hour")}
                >
                  {t("personal.social.reminderInOneHour")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="utang-reminders-dialog__btn shrink-0"
                  data-testid="utang-reminder-preset-tomorrow"
                  onClick={() => setPreset("tomorrow")}
                >
                  {t("personal.social.reminderTomorrow")}
                </Button>
              </div>
            </div>
            {canRemindThem ? null : (
              <p className="utang-reminders-dialog__hint m-0 text-[length:var(--exits-text-xs)] text-muted">
                {t("personal.social.reminderHintMe")}
              </p>
            )}
            <div className="flex min-w-0 flex-wrap gap-2">
              <Button
                type="submit"
                className="utang-reminders-dialog__btn utang-reminders-dialog__btn--primary w-auto"
                disabled={createReminder.isPending}
              >
                <BellPlus className="size-4 shrink-0" aria-hidden="true" />
                {t("personal.social.addReminder")}
              </Button>
              {canRemindThem ? (
                <Button
                  type="button"
                  variant="outline"
                  className="utang-reminders-dialog__btn w-auto"
                  disabled={createReminder.isPending}
                  data-testid="utang-reminder-them"
                  onClick={() => {
                    if (!scheduledFor) {
                      setError(t("personal.social.reminderDateRequired"));
                      return;
                    }
                    setError(null);
                    createReminder.mutate("Counterparty");
                  }}
                >
                  <BellRing className="size-4 shrink-0" aria-hidden="true" />
                  {remindNameLabel}
                </Button>
              ) : null}
            </div>
          </form>
          {error ? (
            <p
              role="alert"
              className="m-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
            >
              {error}
            </p>
          ) : null}
          {remindersQuery.data?.length ? (
            <ul className="utang-reminders-dialog__list exits-list m-0 grid list-none gap-2 p-0">
              {remindersQuery.data.map((reminder) => (
                <li key={reminder.id}>
                  <div className="utang-reminders-dialog__card exits-list__card flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="exits-list__name m-0 text-[length:var(--exits-text-sm)]">
                        {reminder.audience === "Counterparty"
                          ? remindNameLabel
                          : reminder.audience === "Self"
                            ? t("personal.social.remindMe")
                            : reminder.scheduleType}
                      </p>
                      <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                        {new Date(reminder.scheduledForUtc).toLocaleString()} · {reminder.status}
                      </p>
                    </div>
                    {reminder.status === "Scheduled" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="utang-reminders-dialog__btn utang-reminders-dialog__btn--danger"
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
    </div>
  );
}
