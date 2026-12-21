import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Users } from "lucide-react";
import {
  acceptStaffInvitationById,
  declineStaffInvitationById,
  listMyPendingStaffInvitations,
  type AcceptInvitationResultWire,
  type OrganizationInvitationWire,
} from "@/api/platform/staff-invitation-client";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Notice } from "@/components/exits/Notice";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { StatusChip, type StatusChipTone } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { PERSONAL_WORKPLACES_QUERY_KEY } from "@/features/personal/workplaces/PersonalWorkplacesPage";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import "@/features/personal/staff/personal-staff-invitations.css";

export const PERSONAL_STAFF_INVITATIONS_QUERY_KEY = ["personal", "staff-invitations", "pending"] as const;

function invitationStatusTone(status: string): StatusChipTone {
  const normalized = status.trim().toLowerCase();
  if (normalized === "pending") return "warning";
  if (normalized === "accepted") return "success";
  if (normalized === "declined" || normalized === "revoked" || normalized === "expired") {
    return "danger";
  }
  return "info";
}

export function PersonalStaffInvitationsPage() {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { session, signOut } = useSession();
  const [password, setPassword] = useState("");
  const [acceptForId, setAcceptForId] = useState<string | null>(null);
  const [declineId, setDeclineId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [success, setSuccess] = useState<(AcceptInvitationResultWire & { productRoleDisplay?: string | null }) | null>(
    null,
  );

  const pendingQuery = useQuery({
    queryKey: PERSONAL_STAFF_INVITATIONS_QUERY_KEY,
    queryFn: ({ signal }) => listMyPendingStaffInvitations(signal),
    meta: { suppressGlobalError: true, operation: "list personal staff invitations" },
  });

  const acceptMutation = useMutation({
    mutationFn: (invitation: OrganizationInvitationWire) =>
      acceptStaffInvitationById({ invitationId: invitation.id, password }),
  });

  const declineMutation = useMutation({
    mutationFn: (invitationId: string) => declineStaffInvitationById(invitationId),
  });

  async function onAccept(invitation: OrganizationInvitationWire) {
    if (!online || !password.trim()) {
      setActionError(t("staffInvite.personalPasswordRequired"));
      return;
    }
    setActionError(null);
    const result = await acceptMutation.mutateAsync(invitation);
    if (!result.ok) {
      if (result.body?.errorCode === "application.personal.profile.incomplete") {
        navigate("/personal/profile?complete=staff&return=/personal/staff-invitations");
      }
      setActionError(result.body?.detail ?? t("staffInvite.personalAcceptFailed"));
      return;
    }
    setSuccess({
      ...result.result,
      productRoleDisplay: invitation.productRoleDisplay ?? invitation.productRole ?? null,
    });
    setAcceptForId(null);
    setPassword("");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: PERSONAL_STAFF_INVITATIONS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: PERSONAL_WORKPLACES_QUERY_KEY }),
    ]);
  }

  async function onDecline(invitationId: string) {
    if (!online) {
      setActionError(t("staffInvite.onlineRequired"));
      return;
    }
    setActionError(null);
    const result = await declineMutation.mutateAsync(invitationId);
    if (!result.ok) {
      setActionError(result.body?.detail ?? t("staffInvite.personalDeclineFailed"));
      return;
    }
    setAcceptForId(null);
    setDeclineId(null);
    await queryClient.invalidateQueries({ queryKey: PERSONAL_STAFF_INVITATIONS_QUERY_KEY });
  }

  async function openWorkplace(staffLogin: string) {
    await signOut();
    navigate("/sign-in", {
      replace: true,
      state: { staffLoginHint: staffLogin },
    });
  }

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("staffInvite.personalTitle")}
      description={t("staffInvite.personalLede")}
      backTo={personalPageBackNav.more.to}
      backLabel={t(personalPageBackNav.more.labelKey)}
      backTestId="page-header-back-staff-invitations"
      titleTestId="personal-staff-invitations-title"
    />
  );

  const declineDialog = (
    <ExitsConfirmDialog
      open={declineId !== null}
      onOpenChange={(next) => {
        if (!next && !declineMutation.isPending) {
          setDeclineId(null);
        }
      }}
      variant="danger"
      title={t("staffInvite.personalDeclineConfirmTitle")}
      description={t("staffInvite.personalDeclineConfirmBody")}
      confirmLabel={t("staffInvite.personalDecline")}
      cancelLabel={t("staffInvite.cancel")}
      pending={declineMutation.isPending}
      onConfirm={() => {
        const id = declineId;
        if (id) {
          void onDecline(id);
        }
      }}
      data-testid="staff-invitation-decline-confirm"
    />
  );

  if (success) {
    return (
      <div
        className="personal-page exits-page personal-staff-invitations-page flex w-full min-w-0 flex-col gap-3"
        data-testid="personal-staff-invitations-success"
        data-design="premium-balanced"
        data-migrated-route="personal-staff-invitations"
      >
        {pageHeader}
        <p className="m-0 font-semibold">
          {t("personal.workplaces.acceptedLede").replace("{org}", success.organizationDisplayName)}
        </p>
        <div className="personal-staff-invitations-success flex flex-col gap-2">
          <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
            {t("personal.workplaces.workLogin")}
          </p>
          <p className="m-0 font-semibold" data-testid="personal-staff-accepted-login">
            {success.staffLogin}
          </p>
          <p className="m-0 text-[length:var(--exits-text-sm)]">
            {t("personal.workplaces.role")}:{" "}
            {success.productRoleDisplay?.trim() || t("personal.workplaces.roleUnknown")}
          </p>
          {session?.email ? (
            <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
              {t("personal.workplaces.personalAccount")}: {session.email}
            </p>
          ) : null}
        </div>
        <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
          {t("staffInvite.personalPrivacyNote")}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            className="w-full"
            data-testid="personal-staff-accepted-open"
            variant="solid"
            tone="primary"
            shape="auto"
            onClick={() => void openWorkplace(success.staffLogin)}
          >
            {t("personal.workplaces.openNamed").replace("{org}", success.organizationDisplayName)}
          </Button>
          <Button asChild type="button" className="w-full" variant="soft" tone="neutral" shape="auto">
            <Link to="/personal/workplaces" data-testid="personal-staff-accepted-workplaces">
              {t("personal.workplaces.viewMine")}
            </Link>
          </Button>
        </div>
        {declineDialog}
      </div>
    );
  }

  const rows = pendingQuery.data ?? [];
  const showEmpty = pendingQuery.isSuccess && rows.length === 0;
  const showList = pendingQuery.isSuccess && rows.length > 0;

  return (
    <div
      className="personal-page exits-page personal-staff-invitations-page flex w-full min-w-0 flex-col gap-3"
      data-testid="personal-staff-invitations-page"
      data-design="premium-balanced"
      data-migrated-route="personal-staff-invitations"
      data-state={showEmpty ? "empty" : showList ? "populated" : "loading"}
    >
      {pageHeader}

      {actionError ? <Notice tone="danger">{actionError}</Notice> : null}

      {pendingQuery.isLoading ? <LoadingSkeleton count={2} /> : null}
      {pendingQuery.isError ? (
        <ErrorState title={t("error.title")} detail={t("staffInvite.personalLoadError")} />
      ) : null}

      {showEmpty ? (
        <div className="personal-staff-invitations-empty-host">
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-staff-invitations-empty"
            icon={<Users strokeWidth={1.75} aria-hidden />}
            title={t("staffInvite.personalEmptyTitle")}
            detail={t("staffInvite.personalEmptyDetail")}
            testId="personal-staff-invitations-empty"
          />
        </div>
      ) : null}

      {showList ? (
        <ExitsCleanList ownInlineInset={false} data-testid="personal-staff-invitations-list">
          <ExitsCleanListRows>
            {rows.map((invitation) => {
              const orgName = invitation.organizationDisplayName ?? t("staffInvite.thisBusiness");
              const invitedRole =
                invitation.productRoleDisplay?.trim() ||
                invitation.productRole?.trim() ||
                t("staffInvite.orgRoleStaff");
              const statusLabel = invitation.status?.trim() || t("people.filter.pending");
              return (
                <ExitsCleanListRow
                  key={invitation.id}
                  data-testid={`staff-invitation-card-${invitation.id}`}
                  className="flex w-full flex-col gap-2"
                >
                  <div className="personal-staff-invitations-row">
                    <PersonAvatar
                      name={orgName}
                      size="directory"
                      soft
                      className="exits-clean-list__avatar"
                    />
                    <ExitsCleanListRowMain
                      title={orgName}
                      meta={
                        <div className="flex flex-col gap-1.5">
                          <p className="personal-staff-invitations-row__meta">
                            {t("staffInvite.personalInvitedRole").replace("{role}", invitedRole)}
                          </p>
                          <StatusChip tone={invitationStatusTone(statusLabel)} appearance="soft">
                            {statusLabel}
                          </StatusChip>
                        </div>
                      }
                    />
                  </div>
                  {acceptForId === invitation.id ? (
                    <ExitsCleanListRowTrailing className="personal-staff-invitations-actions w-full">
                      <div className="flex w-full flex-col gap-2" data-testid="staff-invitation-accept-confirm">
                        <Label htmlFor={`staff-invitation-password-${invitation.id}`}>
                          {t("staffInvite.personalPasswordLabel")}
                        </Label>
                        <Input
                          id={`staff-invitation-password-${invitation.id}`}
                          name="staff-password"
                          type="password"
                          autoComplete="new-password"
                          value={password}
                          shape="auto"
                          size="md"
                          focusMotion="auto"
                          onChange={(event) => setPassword(event.target.value)}
                        />
                        <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                          {t("staffInvite.personalPasswordHint")}
                        </p>
                        <div className="personal-staff-invitations-actions__pair">
                          <Button
                            type="button"
                            variant="outline"
                            tone="neutral"
                            size="sm"
                            shape="auto"
                            className="w-full"
                            onClick={() => {
                              setAcceptForId(null);
                              setPassword("");
                            }}
                          >
                            {t("staffInvite.cancel")}
                          </Button>
                          <Button
                            type="button"
                            disabled={!online || acceptMutation.isPending || !password.trim()}
                            data-testid="staff-invitation-accept-submit"
                            variant="solid"
                            tone="primary"
                            size="sm"
                            shape="auto"
                            className="w-full"
                            onClick={() => void onAccept(invitation)}
                          >
                            {acceptMutation.isPending ? (
                              <Loader2 className="size-4 animate-spin" aria-hidden />
                            ) : null}
                            {t("staffInvite.personalAccept")}
                          </Button>
                        </div>
                      </div>
                    </ExitsCleanListRowTrailing>
                  ) : (
                    <ExitsCleanListRowTrailing className="personal-staff-invitations-actions w-full">
                      <div className="personal-staff-invitations-actions__pair">
                        <Button
                          type="button"
                          className="w-full"
                          disabled={!online || declineMutation.isPending}
                          data-testid={`staff-invitation-decline-${invitation.id}`}
                          variant="outline"
                          tone="danger"
                          size="sm"
                          shape="auto"
                          onClick={() => setDeclineId(invitation.id)}
                        >
                          {t("staffInvite.personalDecline")}
                        </Button>
                        <Button
                          type="button"
                          className="w-full"
                          disabled={!online}
                          data-testid={`staff-invitation-accept-${invitation.id}`}
                          variant="solid"
                          tone="primary"
                          size="sm"
                          shape="auto"
                          onClick={() => {
                            setAcceptForId(invitation.id);
                            setPassword("");
                            setActionError(null);
                          }}
                        >
                          {t("staffInvite.personalAccept")}
                        </Button>
                      </div>
                    </ExitsCleanListRowTrailing>
                  )}
                </ExitsCleanListRow>
              );
            })}
          </ExitsCleanListRows>
        </ExitsCleanList>
      ) : null}

      {declineDialog}
    </div>
  );
}
