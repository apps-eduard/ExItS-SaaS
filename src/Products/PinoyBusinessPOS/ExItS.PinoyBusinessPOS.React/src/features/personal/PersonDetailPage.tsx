import {
  BellRing,
  HandCoins,
  Copy,
  IdCard,
  Mail,
  Pencil,
  Phone,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { usePageSmartBack } from "@/navigation/useSmartBack";
import { PlatformApiError } from "@/api/platform/platform-http";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsActionSheet, type ExitsActionSheetAction } from "@/components/exits/ExitsActionSheet";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsConfirmDialogSupport } from "@/components/exits/ExitsConfirmDialogSupport";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import { Notice } from "@/components/exits/Notice";
import { PageHeader } from "@/components/exits/PageHeader";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import { Button } from "@/components/shadcn/button";
import { LoadingState } from "@/components/ui/skeleton";
import { EditLocalContactDialog } from "@/features/personal/EditLocalContactDialog";
import {
  useInvalidatePersonalPeople,
  usePersonalConnectionRequestsQuery,
  usePersonalContactDeleteEligibilityQuery,
  usePersonalContactsQuery,
  usePersonalUtangSummariesQuery,
  useRequestConnectionMutation,
  useRevokeConnectionMutation,
  useSoftDeletePersonalContactMutation,
  useUnblockContactMutation,
  useUnlinkContactMutation,
} from "@/features/personal/people-queries";
import { deriveConnectionStatus } from "@/features/personal/people-status";
import { SharedUtangSettingPanel } from "@/features/personal/SharedUtangSettingPanel";
import { PersonalUtangRecordSheet } from "@/features/personal/utang/PersonalUtangRecordSheet";
import { UtangAccountCard } from "@/features/personal/utang/UtangAccountCard";
import { toUtangAccountRow } from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { formatPeso } from "@/lib/format-money";
import { copyTextToClipboard } from "@/diagnostics/copy-text-to-clipboard";
import "@/features/personal/contact-details.css";
import "@/features/personal/utang/personal-utang-hub.css";

const UTANG_PREVIEW_LIMIT = 3;

function InfoRow({
  icon: Icon,
  label,
  value,
  testId,
  emptyLabel,
  activateLabel,
  onEdit,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
  testId: string;
  emptyLabel: string;
  activateLabel?: string;
  onEdit?: () => void;
}) {
  const trimmed = value?.trim() || "";
  const empty = !trimmed;
  const body = (
    <>
      <span className="contact-details__info-icon" aria-hidden>
        <Icon className="size-4" strokeWidth={2.1} />
      </span>
      <div className="contact-details__info-copy">
        <p className="contact-details__info-label">{label}</p>
        <p className="contact-details__info-value" data-empty={empty ? "true" : "false"}>
          {empty ? emptyLabel : trimmed}
        </p>
      </div>
    </>
  );

  if (onEdit) {
    return (
      <li className="contact-details__info-item">
        <button
          type="button"
          className="contact-details__info-row contact-details__info-row--action"
          data-testid={testId}
          onClick={onEdit}
          aria-label={
            activateLabel
              ? `${label}. ${empty ? emptyLabel : trimmed}. ${activateLabel}`
              : `${label}. ${empty ? emptyLabel : trimmed}`
          }
        >
          {body}
        </button>
      </li>
    );
  }

  return (
    <li className="contact-details__info-item contact-details__info-row" data-testid={testId}>
      {body}
    </li>
  );
}

function CopyableExitsIdRow({
  label,
  value,
  testId,
  copyLabel,
  copiedLabel,
}: {
  label: string;
  value: string;
  testId: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <li className="contact-details__info-item contact-details__info-row" data-testid={testId}>
      <span className="contact-details__info-icon" aria-hidden>
        <IdCard className="size-4" strokeWidth={2.1} />
      </span>
      <div className="contact-details__info-copy min-w-0">
        <p className="contact-details__info-label">{label}</p>
        <div className="contact-details__info-value-row">
          <p className="contact-details__info-value m-0 min-w-0">{value}</p>
          <button
            type="button"
            className="contact-details__info-copy-btn"
            data-testid={`${testId}-copy`}
            aria-label={copyLabel}
            onClick={() => {
              void copyTextToClipboard(value).then((ok) => {
                if (ok) {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1800);
                }
              });
            }}
          >
            {copied ? copiedLabel : <Copy className="size-3.5" strokeWidth={2.25} aria-hidden />}
          </button>
        </div>
      </div>
    </li>
  );
}

export function PersonDetailPage() {
  const { contactId = "" } = useParams();
  const { t } = useI18n();
  const toast = useExitsToast();
  const navigate = useNavigate();
  const contactBack = usePageSmartBack({
    fallback: "/personal/people",
    backLabel: t("people.backToFriends"),
    backTestId: "page-header-back-person-detail",
  });
  const contactsQuery = usePersonalContactsQuery();
  const connectionsQuery = usePersonalConnectionRequestsQuery();
  const utangQuery = usePersonalUtangSummariesQuery();
  const invalidatePersonal = useInvalidatePersonalPeople();
  const requestConnection = useRequestConnectionMutation();
  const revokeConnection = useRevokeConnectionMutation();
  const unblockContact = useUnblockContactMutation();
  const unlinkContact = useUnlinkContactMutation();
  const softDeleteContact = useSoftDeletePersonalContactMutation();
  const [mode, setMode] = useState<"lent" | "borrowed">("lent");
  const [recordOpen, setRecordOpen] = useState(false);
  const [editContactOpen, setEditContactOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [confirmUnlink, setConfirmUnlink] = useState(false);
  const [confirmLocalDelete, setConfirmLocalDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const contact = contactsQuery.data?.find((item) => item.id === contactId);
  const connections = connectionsQuery.data ?? [];
  const connection = contact ? deriveConnectionStatus(contact, connections) : null;
  const deleteEligibilityQuery = usePersonalContactDeleteEligibilityQuery(
    contactId,
    connection?.status === "local" && confirmLocalDelete,
  );
  const publicUserId = contact?.resolvedPublicUserId ?? undefined;
  const linkedCounterpartyId = contact?.linkedUserIdentityId ?? null;
  const isConnected = connection?.status === "connected" && Boolean(linkedCounterpartyId);
  const phone = contact?.phone?.trim() || "";
  const email = contact?.email?.trim() || "";

  const related = useMemo(() => {
    if (!contact || !utangQuery.data) {
      return [];
    }
    return [...utangQuery.data.lent, ...utangQuery.data.borrowed].filter(
      (rel) =>
        rel.creditorContactId === contact.id ||
        rel.debtorContactId === contact.id ||
        (contact.linkedUserIdentityId &&
          (rel.creditorUserIdentityId === contact.linkedUserIdentityId ||
            rel.debtorUserIdentityId === contact.linkedUserIdentityId)),
    );
  }, [contact, utangQuery.data]);

  const activeRelated = useMemo(
    () => related.filter((rel) => rel.status.toLowerCase() === "active"),
    [related],
  );

  const showUtangForm = useMemo(() => {
    if (!connection) {
      return false;
    }
    return (
      connection.status !== "request_sent" &&
      connection.status !== "request_received" &&
      connection.status !== "blocked"
    );
  }, [connection]);

  const contactOptionsActions = useMemo<ReadonlyArray<ExitsActionSheetAction>>(() => {
    if (!contact || !connection) {
      return [];
    }
    const actions: ExitsActionSheetAction[] = [];
    const connectedNow =
      connection.status === "connected" && Boolean(contact.linkedUserIdentityId);

    if (connection.status === "local") {
      actions.push({
        id: "edit",
        title: t("people.detail.optionsEditContact"),
        description: t("people.detail.optionsEditLocalHelp"),
        Icon: Pencil,
        tone: "blue",
        testId: "person-detail-options-edit",
        onSelect: () => {
          setOptionsOpen(false);
          setEditContactOpen(true);
        },
      });
      actions.push({
        id: "delete-local",
        title: t("people.detail.optionsDeleteContact"),
        description: t("people.detail.optionsDeleteLocalHelp"),
        Icon: Trash2,
        tone: "danger",
        testId: "person-detail-options-delete-local",
        onSelect: () => {
          setOptionsOpen(false);
          setConfirmLocalDelete(true);
        },
      });
    }

    if (connection.status === "not_connected") {
      actions.push({
        id: "add",
        title: t("people.detail.optionsAdd"),
        description: t("people.detail.optionsAddHelp"),
        Icon: UserPlus,
        tone: "teal",
        testId: "person-detail-options-add",
        onSelect: () => {
          setOptionsOpen(false);
          setActionError(null);
          void requestConnection.mutateAsync(contact.id).catch((err) => {
            setActionError(err instanceof Error ? err.message : t("error.body"));
          });
        },
      });
    }

    if (connectedNow) {
      actions.push({
        id: "delete",
        title: t("people.detail.optionsDelete"),
        description: t("people.detail.optionsDeleteConnectedHelp"),
        Icon: Trash2,
        tone: "danger",
        testId: "person-detail-options-delete",
        onSelect: () => {
          setOptionsOpen(false);
          setConfirmUnlink(true);
        },
      });
    } else if (connection.status === "request_sent" && connection.pendingConnectionRequest) {
      actions.push({
        id: "delete",
        title: t("people.detail.optionsDelete"),
        description: t("people.detail.optionsDeleteRequestHelp").replace(
          "{name}",
          contact.displayName.split(" ")[0] ?? contact.displayName,
        ),
        Icon: Trash2,
        tone: "danger",
        testId: "person-detail-options-delete",
        onSelect: () => {
          setOptionsOpen(false);
          setActionError(null);
          void revokeConnection
            .mutateAsync(connection.pendingConnectionRequest!.id)
            .catch((err) => {
              setActionError(err instanceof Error ? err.message : t("error.body"));
            });
        },
      });
    } else if (connection.status === "blocked") {
      actions.push({
        id: "delete",
        title: t("people.detail.optionsDelete"),
        description: t("people.detail.optionsDeleteBlockedHelp"),
        Icon: Trash2,
        tone: "danger",
        testId: "person-detail-options-delete",
        onSelect: () => {
          setOptionsOpen(false);
          setActionError(null);
          void unblockContact.mutateAsync(contact.id).catch((err) => {
            setActionError(err instanceof Error ? err.message : t("error.body"));
          });
        },
      });
    }

    return actions;
  }, [
    contact,
    connection,
    requestConnection,
    revokeConnection,
    t,
    unblockContact,
  ]);

  const contactQuickActions = useMemo((): ExitsQuickActionItem[] => {
    if (!contact) {
      return [];
    }
    const items: ExitsQuickActionItem[] = [];
    if (phone) {
      items.push({
        id: "call",
        tone: "people",
        label: t("people.detail.qaCall"),
        Icon: Phone,
        testId: "person-detail-qa-call",
        onClick: () => {
          window.location.href = `tel:${phone}`;
        },
      });
    }
    items.push({
      id: "remind",
      tone: "remind",
      label: t("people.detail.qaRemind"),
      Icon: BellRing,
      testId: "person-detail-qa-remind",
      onClick: () => {
        const first = activeRelated[0];
        if (first) {
          void navigate(`/personal/utang/relationships/${first.id}`);
          return;
        }
        void navigate("/personal/todo");
      },
    });
    if (showUtangForm) {
      items.push({
        id: "lend",
        tone: "lent",
        label: t("personal.utang.qaLendShort"),
        Icon: HandCoins,
        testId: "person-detail-utang-lent",
        onClick: () => {
          setMode("lent");
          setRecordOpen(true);
        },
      });
      items.push({
        id: "borrow",
        tone: "owe",
        label: t("personal.utang.qaBorrowShort"),
        Icon: Wallet,
        testId: "person-detail-utang-owe",
        onClick: () => {
          setMode("borrowed");
          setRecordOpen(true);
        },
      });
    }
    if (contactOptionsActions.length > 0) {
      items.push({
        id: "options",
        tone: "neutral",
        label: t("people.detail.options"),
        Icon: SlidersHorizontal,
        testId: "person-detail-qa-options",
        ariaHasPopup: true,
        ariaLabel: t("people.detail.optionsSheetTitle"),
        onClick: () => setOptionsOpen(true),
      });
    }
    return items;
  }, [activeRelated, contact, contactOptionsActions.length, navigate, phone, showUtangForm, t]);

  /** Sum unique active balances by perspective — no double counting across filter lists. */
  const { owesYou, youOwe } = useMemo(() => {
    const seen = new Set<string>();
    let receivable = 0;
    let payable = 0;
    for (const rel of activeRelated) {
      if (seen.has(rel.id)) {
        continue;
      }
      seen.add(rel.id);
      const balance = Number(rel.currentBalance) || 0;
      if (rel.perspective.toLowerCase() === "lent") {
        receivable += balance;
      } else if (rel.perspective.toLowerCase() === "borrowed") {
        payable += balance;
      }
    }
    return { owesYou: receivable, youOwe: payable };
  }, [activeRelated]);

  const netBalance = owesYou - youOwe;
  const previewRecords = activeRelated.slice(0, UTANG_PREVIEW_LIMIT);
  const hasMoreRecords = activeRelated.length > UTANG_PREVIEW_LIMIT;

  function statusLabel(status: NonNullable<typeof connection>["status"]): string {
    switch (status) {
      case "connected":
        return t("people.status.connected");
      case "request_sent":
        return t("people.status.requestSent");
      case "request_received":
        return t("people.status.requestReceived");
      case "blocked":
        return t("people.status.blocked");
      case "local":
        return t("people.status.local");
      default:
        return t("people.status.notConnected");
    }
  }

  function statusTone(
    status: NonNullable<typeof connection>["status"],
  ): "neutral" | "success" | "warning" | "info" {
    if (status === "connected") {
      return "success";
    }
    if (status === "local") {
      return "info";
    }
    if (status === "request_sent" || status === "request_received" || status === "blocked") {
      return "warning";
    }
    return "neutral";
  }

  if (contactsQuery.isLoading || connectionsQuery.isLoading || utangQuery.isLoading) {
    return <LoadingState label={t("loading.label")} />;
  }

  const loadError = contactsQuery.error ?? connectionsQuery.error ?? utangQuery.error;
  if (loadError) {
    return (
      <ErrorState
        title={t("error.title")}
        detail={loadError instanceof PlatformApiError ? loadError.message : t("error.body")}
        error={loadError}
      />
    );
  }

  if (!contact || !connection) {
    return (
      <EmptyState
        align="center"
        icon={<Users className="size-5" strokeWidth={1.75} />}
        title={t("people.detail.notFoundTitle")}
        detail={t("people.detail.notFoundBody")}
      />
    );
  }

  const tone = statusTone(connection.status);
  const isLocalContact = connection.status === "local";
  const netTone = netBalance > 0 ? "positive" : netBalance < 0 ? "negative" : "neutral";
  const openLocalEdit = () => setEditContactOpen(true);

  return (
    <section
      className="contact-details-page personal-page exits-page"
      data-testid="person-detail-page"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("people.detail.title")}
        backTo={contactBack.backTo}
        backLabel={contactBack.backLabel}
        backTestId={contactBack.backTestId}
        onBack={contactBack.onBack}
      />

      <div className="contact-details__profile" data-testid="person-detail-profile">
        <PersonAvatar name={contact.displayName} size="profile" soft />
        <h1 className="contact-details__name" data-testid="person-detail-name">
          {contact.displayName}
        </h1>
        <p className="contact-details__type" data-testid="person-detail-status">
          <span className="contact-details__type-dot" data-tone={tone} aria-hidden />
          {statusLabel(connection.status)}
        </p>
      </div>

      <ExitsQuickActions
        className="contact-details__qa"
        testId="person-detail-qa"
        ariaLabel={t("personal.home.quickActions")}
        actions={contactQuickActions}
      />

      <section data-testid="person-detail-finance">
        <h2 className="contact-details__section-title">{t("people.detail.financialOverview")}</h2>
        <div className="contact-details__finance-grid">
          <div className="contact-details__finance-card" data-testid="person-detail-owes-you">
            <p className="contact-details__finance-label">{t("people.detail.owesYou")}</p>
            <p className="contact-details__finance-amount" data-tone="receivable">
              <MoneyDisplay amount={owesYou} className="!text-[1.125rem]" />
            </p>
          </div>
          <div className="contact-details__finance-card" data-testid="person-detail-you-owe">
            <p className="contact-details__finance-label">{t("people.detail.youOwe")}</p>
            <p className="contact-details__finance-amount" data-tone="payable">
              <MoneyDisplay amount={youOwe} className="!text-[1.125rem]" />
            </p>
          </div>
        </div>
        <div className="contact-details__finance-net" data-testid="person-detail-net-balance">
          <p className="contact-details__finance-net-label">{t("people.detail.netBalance")}</p>
          <p className="contact-details__finance-net-amount" data-tone={netTone}>
            {formatPeso(netBalance)}
          </p>
        </div>
      </section>

      <section data-testid="person-detail-contact-card">
        <h2 className="contact-details__section-title">{t("people.detail.contactDetail")}</h2>
        <ul className="contact-details__info-list">
          {isLocalContact || phone ? (
            <InfoRow
              icon={Phone}
              label={t("people.detail.phone")}
              value={phone}
              emptyLabel={t("people.detail.emptyValue")}
              testId="person-detail-contact-phone"
              activateLabel={isLocalContact ? t("people.detail.tapToEdit") : undefined}
              onEdit={isLocalContact ? openLocalEdit : undefined}
            />
          ) : null}
          {isLocalContact || email ? (
            <InfoRow
              icon={Mail}
              label={t("people.column.email")}
              value={email}
              emptyLabel={t("people.detail.emptyValue")}
              testId="person-detail-contact-email"
              activateLabel={isLocalContact ? t("people.detail.tapToEdit") : undefined}
              onEdit={isLocalContact ? openLocalEdit : undefined}
            />
          ) : null}
          {publicUserId ? (
            <CopyableExitsIdRow
              label={t("people.add.exitsId")}
              value={publicUserId}
              testId="person-detail-contact-id"
              copyLabel={t("people.detail.copyExitsId")}
              copiedLabel={t("qr.copied")}
            />
          ) : null}
        </ul>
      </section>

      <section data-testid="person-detail-utang-card">
        <h2 className="contact-details__section-title">{t("people.detail.utangRecords")}</h2>
        {previewRecords.length === 0 ? (
          <EmptyState
            align="center"
            size="compact"
            className="contact-details__utang-empty"
            icon={<HandCoins className="size-5" strokeWidth={1.75} />}
            title={t("people.detail.utangEmptyTitle")}
            detail={t("people.detail.utangEmptyBody")}
          />
        ) : (
          <>
            <ul className="contact-details__utang-list" data-testid="person-detail-utang-records">
              {previewRecords.map((rel) => (
                <li key={rel.id}>
                  <UtangAccountCard
                    row={toUtangAccountRow(rel, [
                      {
                        id: contact.id,
                        displayName: contact.displayName,
                        linkedUserIdentityId: contact.linkedUserIdentityId ?? null,
                      },
                    ])}
                  />
                </li>
              ))}
            </ul>
            {hasMoreRecords ? (
              <div className="contact-details__utang-footer">
                <Button asChild variant="outline" tone="neutral" className="w-full">
                  <Link
                    to={`/personal/utang?contact=${contact.id}`}
                    data-testid="person-detail-utang-view-all"
                  >
                    {t("people.detail.viewAllRecords")}
                  </Link>
                </Button>
              </div>
            ) : null}
          </>
        )}
      </section>

      {isConnected && linkedCounterpartyId ? (
        <section
          id="person-detail-shared-utang-prefs"
          className="contact-details__prefs"
          data-testid="person-detail-shared-utang-prefs"
        >
          <h2 className="contact-details__section-title">
            {t("personal.utang.prefsTitle").replace("{name}", contact.displayName)}
          </h2>
          <SharedUtangSettingPanel
            contactId={contact.id}
            displayName={contact.displayName}
            connectedAtUtc={contact.connectedAtUtc}
            createdAtUtc={contact.createdAtUtc}
            counterpartyUserIdentityId={linkedCounterpartyId}
            hideSafetyActions
          />
        </section>
      ) : null}

      {connection.status === "local" ? (
        <EditLocalContactDialog
          open={editContactOpen}
          contact={contact}
          onOpenChange={setEditContactOpen}
        />
      ) : null}

      <ExitsActionSheet
        open={optionsOpen}
        onOpenChange={setOptionsOpen}
        title={t("people.detail.optionsSheetTitle")}
        testId="person-detail-options-sheet"
        panelId="person-detail-options-sheet"
        actions={contactOptionsActions}
      />

      <ExitsConfirmDialog
        open={confirmUnlink}
        onOpenChange={setConfirmUnlink}
        variant="warning"
        title={t("people.detail.unlinkConfirmTitle").replace("{name}", contact.displayName)}
        description={t("people.detail.unlinkConfirmBody")}
        confirmLabel={t("people.detail.unlinkConfirmAction")}
        cancelLabel={t("people.add.cancel")}
        pending={unlinkContact.isPending}
        onConfirm={() => {
          setActionError(null);
          void unlinkContact
            .mutateAsync(contact.id)
            .then(() => setConfirmUnlink(false))
            .catch((err) => {
              setActionError(err instanceof Error ? err.message : t("error.body"));
            });
        }}
        data-testid="person-detail-unlink-confirm"
      />

      {connection.status === "local" ? (
        <ExitsConfirmDialog
          open={confirmLocalDelete}
          onOpenChange={setConfirmLocalDelete}
          icon={
            deleteEligibilityQuery.isError
              ? ShieldAlert
              : deleteEligibilityQuery.data?.allowed === false
                ? ShieldAlert
                : Trash2
          }
          variant={
            deleteEligibilityQuery.isError || deleteEligibilityQuery.data?.allowed === false
              ? "warning"
              : "danger"
          }
          title={
            deleteEligibilityQuery.isError
              ? t("people.detail.deleteLocalBlockedTitle")
              : deleteEligibilityQuery.data?.allowed === false
                ? t("people.detail.deleteLocalBlockedTitle")
                : t("people.detail.deleteLocalConfirmTitle").replace("{name}", contact.displayName)
          }
          description={
            deleteEligibilityQuery.isLoading || deleteEligibilityQuery.isFetching
              ? t("loading.label")
              : deleteEligibilityQuery.isError
                ? deleteEligibilityQuery.error instanceof Error
                  ? deleteEligibilityQuery.error.message
                  : t("error.body")
                : deleteEligibilityQuery.data?.allowed === false
                  ? deleteEligibilityQuery.data.blockReason ??
                    t("people.detail.deleteLocalBlockedBalance")
                  : t("people.detail.deleteLocalConfirmBody")
          }
          supporting={
            deleteEligibilityQuery.data?.allowed === false ? (
              <span>
                {t("people.detail.deleteLocalOpenCount").replace(
                  "{count}",
                  String(deleteEligibilityQuery.data.openRecordCount),
                )}
                {" · "}
                {t("people.detail.deleteLocalReceivable").replace(
                  "{amount}",
                  String(deleteEligibilityQuery.data.receivableBalance),
                )}
                {" · "}
                {t("people.detail.deleteLocalPayable").replace(
                  "{amount}",
                  String(deleteEligibilityQuery.data.payableBalance),
                )}
              </span>
            ) : deleteEligibilityQuery.data?.allowed === true ? (
              <ExitsConfirmDialogSupport>{t("people.detail.deleteLocalHistoryPreserved")}</ExitsConfirmDialogSupport>
            ) : null
          }
          confirmLabel={
            deleteEligibilityQuery.data?.allowed === false
              ? t("people.detail.viewAllRecords")
              : t("people.detail.deleteLocalConfirmAction")
          }
          cancelLabel={
            deleteEligibilityQuery.data?.allowed === false || deleteEligibilityQuery.isError
              ? t("people.detail.deleteLocalClose")
              : t("people.add.cancel")
          }
          pending={softDeleteContact.isPending}
          confirmDisabled={
            deleteEligibilityQuery.data?.allowed === false
              ? false
              : deleteEligibilityQuery.isLoading ||
                deleteEligibilityQuery.isFetching ||
                deleteEligibilityQuery.isError ||
                deleteEligibilityQuery.data?.allowed !== true
          }
          onConfirm={() => {
            if (deleteEligibilityQuery.data?.allowed === false) {
              setConfirmLocalDelete(false);
              document.getElementById("person-detail-utang-records")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
              return;
            }
            if (deleteEligibilityQuery.data?.allowed !== true) {
              return;
            }
            void softDeleteContact
              .mutateAsync(contact.id)
              .then(() => {
                setConfirmLocalDelete(false);
                toast.success(
                  t("people.detail.deleteLocalSuccess"),
                  t("people.detail.deleteLocalSuccessBody"),
                );
                void navigate("/personal/people");
              })
              .catch((err) => {
                const message = err instanceof Error ? err.message : t("error.body");
                setActionError(message);
                toast.error(t("error.title"), message);
              });
          }}
          data-testid="person-detail-delete-local-confirm"
        />
      ) : null}

      {actionError ? (
        <Notice tone="danger" testId="person-detail-action-error">
          {actionError}
        </Notice>
      ) : null}

      <PersonalUtangRecordSheet
        open={recordOpen}
        onOpenChange={setRecordOpen}
        direction={mode}
        contactId={contact.id}
        lockContact
        relatedSummaries={related}
        testId="person-detail-record"
        onSuccess={() => {
          void invalidatePersonal();
        }}
      />
    </section>
  );
}
