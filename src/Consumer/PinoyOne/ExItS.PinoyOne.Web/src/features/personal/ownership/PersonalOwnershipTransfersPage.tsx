import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight, Loader2, Users } from "lucide-react";
import {
  acceptOwnershipTransfer,
  declineOwnershipTransfer,
  listMyPendingOwnershipTransfers,
  type OrganizationOwnershipTransferDto,
} from "@/api/platform/ownership-transfer-client";
import { PlatformApiError } from "@/api/platform/platform-http";
import { CountBadge } from "@/components/exits/CountChip";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsConfirmDialogSupport } from "@/components/exits/ExitsConfirmDialogSupport";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Notice } from "@/components/exits/Notice";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { StatusChip } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { formatShortDate } from "@/features/personal/people-status";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { ONLINE_REQUIRED_CODES, onlineRequiredDetailKey } from "@/connectivity/online-required";
import { useSwitchToBusiness } from "@/business-handoff/use-switch-to-business";
import "@/features/personal/personal-notifications-ui.css";
import "@/features/personal/ownership/personal-ownership-transfers.css";

export const PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY = [
  "personal",
  "ownership-transfers",
  "pending",
] as const;

function organizationLabel(transfer: OrganizationOwnershipTransferDto): string {
  return (
    transfer.organizationDisplayName?.trim() ||
    transfer.publicOrganizationId?.trim() ||
    transfer.organizationId
  );
}

function productLabel(transfer: OrganizationOwnershipTransferDto): string | null {
  return transfer.publicOrganizationId?.trim() || null;
}

function isTransferExpired(transfer: OrganizationOwnershipTransferDto, nowMs: number): boolean {
  if (transfer.status.trim().toLowerCase() === "expired") {
    return true;
  }
  const expires = Date.parse(transfer.expiresAtUtc);
  return Number.isFinite(expires) && expires < nowMs;
}

function isConflictError(error: unknown): boolean {
  if (!(error instanceof PlatformApiError)) {
    return false;
  }
  if (error.status === 409) {
    return true;
  }
  const code = (error.errorCode ?? "").toLowerCase();
  return code.includes("ownership_transfer") && code.includes("conflict");
}

type ConfirmMode = "accept" | "decline" | null;

type SuccessState = {
  organizationName: string;
};

export function PersonalOwnershipTransfersPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const online = useBrowserOnline();
  const refreshOwnedBusinesses = () =>
    queryClient.invalidateQueries({ queryKey: ["personal", "product-affiliations"] });
  const { switching, switchToBusiness } = useSwitchToBusiness();
  const [confirmForId, setConfirmForId] = useState<string | null>(null);
  const [confirmMode, setConfirmMode] = useState<ConfirmMode>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const pendingQuery = useQuery({
    queryKey: PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY,
    queryFn: ({ signal }) => listMyPendingOwnershipTransfers(signal),
  });

  const acceptMutation = useMutation({
    mutationFn: (transferId: string) => acceptOwnershipTransfer(transferId),
  });

  const declineMutation = useMutation({
    mutationFn: (transferId: string) => declineOwnershipTransfer(transferId),
  });

  const busy = acceptMutation.isPending || declineMutation.isPending;
  const offlineBlocked = !online;
  const nowMs = Date.now();
  const transfers = pendingQuery.data ?? [];
  const confirmTransfer =
    transfers.find((item) => item.id === confirmForId) ??
    null;

  async function refetchPending() {
    await queryClient.invalidateQueries({ queryKey: PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY });
  }

  function openConfirm(transferId: string, mode: ConfirmMode) {
    if (busy || offlineBlocked) return;
    setActionError(null);
    setConfirmForId(transferId);
    setConfirmMode(mode);
  }

  function closeConfirm() {
    if (busy) return;
    setConfirmForId(null);
    setConfirmMode(null);
  }

  async function onAcceptConfirm(transfer: OrganizationOwnershipTransferDto) {
    if (offlineBlocked) {
      setActionError(t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalOwnershipTransfer)));
      return;
    }
    setActionError(null);
    try {
      await acceptMutation.mutateAsync(transfer.id);
      setSuccess({ organizationName: organizationLabel(transfer) });
      setConfirmForId(null);
      setConfirmMode(null);
    } catch (error) {
      if (isConflictError(error)) {
        await refetchPending();
        setActionError(t("personal.ownershipTransfers.staleConflict"));
        setConfirmForId(null);
        setConfirmMode(null);
        return;
      }
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.ownershipTransfers.acceptFailed"),
      );
    }
  }

  async function onDeclineConfirm(transfer: OrganizationOwnershipTransferDto) {
    if (offlineBlocked) {
      setActionError(t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalOwnershipTransfer)));
      return;
    }
    setActionError(null);
    try {
      await declineMutation.mutateAsync(transfer.id);
      await refetchPending();
      setConfirmForId(null);
      setConfirmMode(null);
    } catch (error) {
      if (isConflictError(error)) {
        await refetchPending();
        setActionError(t("personal.ownershipTransfers.staleConflict"));
        setConfirmForId(null);
        setConfirmMode(null);
        return;
      }
      setActionError(
        error instanceof PlatformApiError
          ? error.message
          : t("personal.ownershipTransfers.declineFailed"),
      );
    }
  }

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("personal.ownershipTransfers.title")}
      description={t("personal.ownershipTransfers.lede")}
      backTo={personalPageBackNav.more.to}
      backLabel={t(personalPageBackNav.more.labelKey)}
      backTestId="page-header-back-ownership-transfers"
    />
  );

  if (success) {
    return (
      <div
        className="personal-page ownership-transfers-page exits-page"
        data-testid="personal-ownership-transfers-page"
        data-design="premium-balanced"
        data-migrated-route="personal-ownership-transfers"
      >
        {pageHeader}
        <section
          className="ownership-transfer-success exits-animate-panel"
          data-shell="premium"
          data-testid="ownership-transfer-success"
        >
          <h2 className="ownership-transfer-success__title">
            {t("personal.ownershipTransfers.successTitle").replace(
              "{name}",
              success.organizationName,
            )}
          </h2>
          <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
            {t("personal.ownershipTransfers.successDetail")}
          </p>
          <div className="ownership-transfer-success__actions">
            <Button
              type="button"
              variant="outline"
              tone="neutral"
              size="md"
              shape="auto"
              data-testid="ownership-stay-personal"
              onClick={() => {
                setSuccess(null);
                void queryClient.invalidateQueries({
                  queryKey: PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY,
                });
                void refreshOwnedBusinesses();
              }}
            >
              {t("personal.ownershipTransfers.stayPersonal")}
            </Button>
            <Button
              type="button"
              variant="solid"
              tone="primary"
              size="md"
              shape="auto"
              disabled={switching || offlineBlocked}
              data-testid="ownership-go-to-business"
              onClick={() => {
                void (async () => {
                  await refreshOwnedBusinesses();
                  await switchToBusiness();
                })();
              }}
            >
              {switching ? (
                <Loader2 className="size-[1.125rem] shrink-0 animate-spin" aria-hidden />
              ) : null}
              {switching
                ? t("personal.more.switchingBusiness")
                : t("personal.ownershipTransfers.goToBusiness")}
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      className="personal-page ownership-transfers-page exits-page"
      data-testid="personal-ownership-transfers-page"
      data-design="premium-balanced"
      data-migrated-route="personal-ownership-transfers"
    >
      {pageHeader}

      {offlineBlocked ? (
        <p
          className="m-0 text-[length:var(--exits-text-sm)] text-muted"
          data-testid="ownership-transfer-offline"
        >
          {t(onlineRequiredDetailKey(ONLINE_REQUIRED_CODES.PersonalOwnershipTransfer))}
        </p>
      ) : null}

      {actionError ? (
        <p
          className="m-0 text-[length:var(--exits-text-sm)] text-danger"
          role="alert"
          data-testid="ownership-transfer-action-error"
        >
          {actionError}
        </p>
      ) : null}

      <section
        className="ownership-transfers-section"
        data-testid="ownership-transfers-pending"
        aria-labelledby="ownership-transfers-pending-heading"
      >
        <div className="ownership-transfers-section__header">
          <h2
            id="ownership-transfers-pending-heading"
            className="ownership-transfers-section__heading"
          >
            <ExitsCardTitleIcon
              icon={ArrowLeftRight}
              tone="violet"
              data-testid="ownership-transfers-pending-icon"
            />
            <span className="ownership-transfers-section__heading-text">
              {t("personal.ownershipTransfers.pendingSection")}
            </span>
          </h2>
          <CountBadge
            count={transfers.length}
            tone="neutral"
            size="sm"
            hideZero={false}
          />
        </div>

        {pendingQuery.isLoading ? <LoadingSkeleton count={3} /> : null}

        {pendingQuery.isError ? (
          <div className="flex flex-col gap-2">
            <ErrorState
              title={t("personal.ownershipTransfers.errorTitle")}
              detail={t("personal.ownershipTransfers.errorDetail")}
              error={pendingQuery.error}
              operation="list pending ownership transfers"
            />
            <Button
              type="button"
              variant="outline"
              tone="neutral"
              size="md"
              shape="auto"
              className="w-full sm:w-auto"
              data-testid="ownership-transfer-retry"
              onClick={() => void pendingQuery.refetch()}
            >
              {t("personal.ownershipTransfers.retry")}
            </Button>
          </div>
        ) : null}

        {!pendingQuery.isLoading &&
        !pendingQuery.isError &&
        transfers.length === 0 ? (
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-notifications-empty"
            icon={<Users strokeWidth={1.75} aria-hidden />}
            title={t("personal.ownershipTransfers.emptyTitle")}
            detail={t("personal.ownershipTransfers.emptyDetail")}
            testId="ownership-transfer-empty"
          />
        ) : null}

        {!pendingQuery.isLoading && !pendingQuery.isError && transfers.length > 0 ? (
          <ul className="ownership-transfers-list" role="list">
            {transfers.map((transfer) => {
              const expired = isTransferExpired(transfer, nowMs);
              const name = organizationLabel(transfer);
              const product = productLabel(transfer);
              const offeredTo =
                transfer.toDisplayName?.trim() ||
                transfer.toPublicUserId?.trim() ||
                null;

              return (
                <li
                  key={transfer.id}
                  className="ownership-transfer-card exits-animate-panel"
                  data-shell="premium"
                  data-testid="ownership-transfer-card"
                >
                  <div className="ownership-transfer-card__head">
                    <PersonAvatar name={name} size="directory" soft />
                    <div className="ownership-transfer-card__copy">
                      <h3 className="ownership-transfer-card__name">{name}</h3>
                      {product ? (
                        <p className="ownership-transfer-card__product">{product}</p>
                      ) : null}
                    </div>
                    <span className="ownership-transfer-card__status">
                      {expired ? (
                        <StatusChip tone="info" appearance="soft" shape="soft">
                          {t("personal.ownershipTransfers.statusExpired")}
                        </StatusChip>
                      ) : (
                        <StatusChip tone="warning" appearance="soft" shape="soft">
                          {t("personal.ownershipTransfers.statusPending")}
                        </StatusChip>
                      )}
                    </span>
                  </div>

                  <div className="ownership-transfer-card__facts">
                    <div className="ownership-transfer-card__fact">
                      <span className="ownership-transfer-card__fact-label">
                        {t("personal.ownershipTransfers.expiresLabel")}
                      </span>
                      <span className="ownership-transfer-card__fact-value">
                        {formatShortDate(transfer.expiresAtUtc)}
                      </span>
                    </div>
                    {offeredTo ? (
                      <div className="ownership-transfer-card__fact">
                        <span className="ownership-transfer-card__fact-label">
                          {t("personal.ownershipTransfers.offeredToLabel")}
                        </span>
                        <span className="ownership-transfer-card__fact-value">{offeredTo}</span>
                      </div>
                    ) : null}
                    <div className="ownership-transfer-card__fact">
                      <span className="ownership-transfer-card__fact-label">
                        {t("personal.ownershipTransfers.statusLabel")}
                      </span>
                      <span className="ownership-transfer-card__fact-value">
                        {expired
                          ? t("personal.ownershipTransfers.statusExpired")
                          : t("personal.ownershipTransfers.statusPending")}
                      </span>
                    </div>
                  </div>

                  {!expired ? (
                    <Notice tone="warning" testId="ownership-transfer-warning">
                      {t("personal.ownershipTransfers.cardHint")}
                    </Notice>
                  ) : null}

                  {expired ? (
                    <p
                      className="m-0 text-[length:var(--exits-text-sm)] text-muted"
                      data-testid="ownership-transfer-expired"
                    >
                      {t("personal.ownershipTransfers.expiredDetail")}
                    </p>
                  ) : (
                    <div className="ownership-transfer-card__actions">
                      <Button
                        type="button"
                        variant="outline"
                        tone="danger"
                        size="md"
                        shape="auto"
                        disabled={busy || offlineBlocked}
                        data-testid="ownership-transfer-decline"
                        onClick={() => openConfirm(transfer.id, "decline")}
                      >
                        {t("personal.ownershipTransfers.decline")}
                      </Button>
                      <Button
                        type="button"
                        variant="solid"
                        tone="primary"
                        size="md"
                        shape="auto"
                        disabled={busy || offlineBlocked}
                        data-testid="ownership-transfer-accept"
                        onClick={() => openConfirm(transfer.id, "accept")}
                      >
                        {t("personal.ownershipTransfers.review")}
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <ExitsConfirmDialog
        open={confirmMode === "accept" && confirmTransfer !== null}
        onOpenChange={(next) => {
          if (!next) {
            closeConfirm();
          }
        }}
        variant="warning"
        title={
          confirmTransfer
            ? t("personal.ownershipTransfers.acceptTitle").replace(
                "{name}",
                organizationLabel(confirmTransfer),
              )
            : t("personal.ownershipTransfers.review")
        }
        description={t("personal.ownershipTransfers.cardHint")}
        confirmLabel={t("personal.ownershipTransfers.acceptConfirm")}
        cancelLabel={t("personal.ownershipTransfers.cancel")}
        pending={acceptMutation.isPending}
        confirmDisabled={offlineBlocked}
        onConfirm={() => {
          if (confirmTransfer) {
            void onAcceptConfirm(confirmTransfer);
          }
        }}
        data-testid="ownership-transfer-accept-confirm"
        supporting={
          <ExitsConfirmDialogSupport>
            <ul className="ownership-transfer-accept-bullets">
              <li>{t("personal.ownershipTransfers.acceptBulletOwner")}</li>
              <li>{t("personal.ownershipTransfers.acceptBulletLeave")}</li>
              <li>{t("personal.ownershipTransfers.acceptBulletDataStays")}</li>
              <li>{t("personal.ownershipTransfers.acceptBulletNotTransferred")}</li>
            </ul>
          </ExitsConfirmDialogSupport>
        }
      />

      <ExitsConfirmDialog
        open={confirmMode === "decline" && confirmTransfer !== null}
        onOpenChange={(next) => {
          if (!next) {
            closeConfirm();
          }
        }}
        variant="danger"
        title={
          confirmTransfer
            ? t("personal.ownershipTransfers.declineTitle").replace(
                "{name}",
                organizationLabel(confirmTransfer),
              )
            : t("personal.ownershipTransfers.decline")
        }
        description={t("personal.ownershipTransfers.declineDetail")}
        confirmLabel={t("personal.ownershipTransfers.declineConfirm")}
        cancelLabel={t("personal.ownershipTransfers.cancel")}
        pending={declineMutation.isPending}
        confirmDisabled={offlineBlocked}
        onConfirm={() => {
          if (confirmTransfer) {
            void onDeclineConfirm(confirmTransfer);
          }
        }}
        data-testid="ownership-transfer-decline-confirm"
      />
    </div>
  );
}
