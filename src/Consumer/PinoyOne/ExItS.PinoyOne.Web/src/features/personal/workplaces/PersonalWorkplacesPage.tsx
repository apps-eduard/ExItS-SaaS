import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  Loader2,
  LogIn,
  Mail,
} from "lucide-react";
import {
  acceptStaffInvitationById,
  declineStaffInvitationById,
  listMyPendingStaffInvitations,
  type OrganizationInvitationWire,
} from "@/api/platform/staff-invitation-client";
import {
  completeWorkplacePasswordReset,
  listPersonalWorkplaces,
  type PersonalWorkplaceWire,
} from "@/api/platform/personal-workplaces-client";
import { CountBadge } from "@/components/exits/CountChip";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { ExitsStatusIndicator } from "@/components/exits/ExitsStatusIndicator";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { PageHeader } from "@/components/exits/PageHeader";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { StatusChip } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { PERSONAL_STAFF_INVITATIONS_QUERY_KEY } from "@/features/personal/staff/PersonalStaffInvitationsPage";
import { WorkplaceSignInDialog } from "@/features/personal/workplaces/WorkplaceSignInDialog";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import "@/features/personal/personal-notifications-ui.css";
import "@/features/personal/workplaces/personal-workplaces.css";

export const PERSONAL_WORKPLACES_QUERY_KEY = ["personal", "workplaces"] as const;

/** Shared cache shape for the workplaces query: a list, including an older wrapped result. */
export function workplacesFromQueryData(data: unknown): PersonalWorkplaceWire[] {
  if (Array.isArray(data)) {
    return data as PersonalWorkplaceWire[];
  }
  if (
    data &&
    typeof data === "object" &&
    "workplaces" in data &&
    Array.isArray((data as { workplaces: unknown }).workplaces)
  ) {
    return (data as { workplaces: PersonalWorkplaceWire[] }).workplaces;
  }
  return [];
}

export async function queryPersonalWorkplaces(
  signal?: AbortSignal,
  loadError = "Unable to load workplaces.",
): Promise<PersonalWorkplaceWire[]> {
  const result = await listPersonalWorkplaces(signal);
  if (!result.ok) {
    throw new Error(result.body?.detail ?? loadError);
  }
  return workplacesFromQueryData(result.workplaces);
}

function isActiveMembershipStatus(status: string): boolean {
  return status.trim().localeCompare("Active", undefined, { sensitivity: "accent" }) === 0;
}

function membershipStatusTone(status: string): ExitsSemanticTone {
  const normalized = status.trim().toLowerCase();
  if (normalized === "active") {
    return "success";
  }
  if (normalized === "suspended") {
    return "warning";
  }
  return "info";
}

function membershipStatusLabel(status: string, t: (key: MessageKey) => string): string {
  if (isActiveMembershipStatus(status)) {
    return t("personal.workplaces.statusActive");
  }
  if (status.trim().localeCompare("Suspended", undefined, { sensitivity: "accent" }) === 0) {
    return t("personal.workplaces.statusSuspended");
  }
  return status;
}

function roleLabel(workplace: PersonalWorkplaceWire, t: (key: MessageKey) => string): string {
  return (
    workplace.productRoleDisplay?.trim() ||
    workplace.membershipRoleDisplay?.trim() ||
    t("personal.workplaces.roleUnknown")
  );
}

function branchLabel(workplace: PersonalWorkplaceWire, t: (key: MessageKey) => string): string {
  if (workplace.branches.length === 0) {
    return t("personal.workplaces.branchUnknown");
  }
  if (workplace.branches.length === 1) {
    return workplace.branches[0]!.name;
  }
  return workplace.branches.map((branch) => branch.name).join(", ");
}

function workplaceMetaLine(workplace: PersonalWorkplaceWire, t: (key: MessageKey) => string): string {
  return `${roleLabel(workplace, t)} · ${branchLabel(workplace, t)}`;
}

export function PersonalWorkplacesPage() {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { session } = useSession();
  const personalEmail = session?.email?.trim() || null;

  const [password, setPassword] = useState("");
  const [acceptForId, setAcceptForId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const routedSignInError =
    (location.state as { workplaceSignInError?: string } | null)?.workplaceSignInError ?? null;
  const visibleActionError = actionError ?? routedSignInError;
  const [notice, setNotice] = useState<string | null>(null);
  const [signInWorkplace, setSignInWorkplace] = useState<PersonalWorkplaceWire | null>(null);
  const [newPassword, setNewPassword] = useState<Record<string, string>>({});
  const [confirmPassword, setConfirmPassword] = useState<Record<string, string>>({});
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<{
    organizationDisplayName: string;
    staffLogin: string;
    productRoleDisplay: string | null;
    organizationId: string;
  } | null>(null);

  const workplacesQuery = useQuery({
    queryKey: PERSONAL_WORKPLACES_QUERY_KEY,
    queryFn: ({ signal }) =>
      queryPersonalWorkplaces(signal, t("personal.workplaces.loadError")),
    meta: { suppressGlobalError: true, operation: "list personal workplaces" },
  });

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

  const workplaces = workplacesFromQueryData(workplacesQuery.data);
  const pending = pendingQuery.data ?? [];

  const acceptedWorkplace = useMemo(() => {
    if (!accepted) {
      return null;
    }
    return (
      workplaces.find((item) => item.organizationId === accepted.organizationId) ?? null
    );
  }, [accepted, workplaces]);

  async function onAccept(invitation: OrganizationInvitationWire) {
    if (!online || !password.trim()) {
      setActionError(t("staffInvite.personalPasswordRequired"));
      return;
    }
    setActionError(null);
    const result = await acceptMutation.mutateAsync(invitation);
    if (!result.ok) {
      if (result.body?.errorCode === "application.personal.profile.incomplete") {
        navigate("/personal/profile?complete=staff&return=/personal/workplaces");
      }
      setActionError(result.body?.detail ?? t("staffInvite.personalAcceptFailed"));
      return;
    }
    setAccepted({
      organizationDisplayName: result.result.organizationDisplayName,
      staffLogin: result.result.staffLogin,
      productRoleDisplay: invitation.productRoleDisplay ?? invitation.productRole ?? null,
      organizationId: result.result.organizationId,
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
    await queryClient.invalidateQueries({ queryKey: PERSONAL_STAFF_INVITATIONS_QUERY_KEY });
  }

  async function saveResetPassword(workplace: PersonalWorkplaceWire) {
    const requestId = workplace.passwordResetRequestId;
    const next = newPassword[workplace.membershipId] ?? "";
    const confirm = confirmPassword[workplace.membershipId] ?? "";
    if (!requestId || !online) {
      return;
    }
    if (next !== confirm) {
      setActionError(t("personal.workplaces.passwordMismatch"));
      return;
    }
    setActionError(null);
    setResettingId(workplace.membershipId);
    const result = await completeWorkplacePasswordReset(workplace.membershipId, requestId, next);
    setResettingId(null);
    if (!result.ok) {
      setActionError(result.body?.detail ?? t("personal.workplaces.resetApproved"));
      return;
    }
    setNewPassword((current) => ({ ...current, [workplace.membershipId]: "" }));
    setConfirmPassword((current) => ({ ...current, [workplace.membershipId]: "" }));
    setNotice(t("personal.workplaces.resetSaved"));
    await queryClient.invalidateQueries({ queryKey: PERSONAL_WORKPLACES_QUERY_KEY });
  }

  const pageHeader = (
    <PageHeader
      variant="compact"
      contextual
      title={t("personal.workplaces.title")}
      description={t("personal.workplaces.lede")}
      backTo={personalPageBackNav.more.to}
      backLabel={t(personalPageBackNav.more.labelKey)}
      backTestId="page-header-back-workplaces"
    />
  );

  if (accepted) {
    const role =
      acceptedWorkplace?.productRoleDisplay?.trim() ||
      accepted.productRoleDisplay?.trim() ||
      t("personal.workplaces.roleUnknown");
    const branch =
      acceptedWorkplace && acceptedWorkplace.branches.length > 0
        ? branchLabel(acceptedWorkplace, t)
        : t("personal.workplaces.branchPending");

    return (
      <div
        className="personal-page workplaces-page exits-page"
        data-testid="personal-workplaces-accept-success"
        data-design="premium-balanced"
        data-migrated-route="personal-workplaces"
      >
        {pageHeader}
        <p className="m-0 font-semibold" data-testid="personal-workplaces-accepted-lede">
          {t("personal.workplaces.acceptedLede").replace("{org}", accepted.organizationDisplayName)}
        </p>
        <div className="flex flex-col gap-2 rounded-[var(--exits-radius-md)] border border-border p-3">
          <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
            {t("personal.workplaces.workLogin")}
          </p>
          <p className="m-0 font-semibold" data-testid="personal-workplaces-accepted-login">
            {accepted.staffLogin}
          </p>
          <p className="m-0 text-[length:var(--exits-text-sm)]">
            {t("personal.workplaces.role")}: {role}
          </p>
          <p className="m-0 text-[length:var(--exits-text-sm)]">
            {t("personal.workplaces.branch")}: {branch}
          </p>
          {personalEmail ? (
            <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
              {t("personal.workplaces.personalAccount")}: {personalEmail}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            className="w-full"
            disabled={!online}
            data-testid="personal-workplaces-accepted-open"
            onClick={() =>
              setSignInWorkplace({
                organizationId: accepted.organizationId,
                organizationDisplayName: accepted.organizationDisplayName,
                publicOrganizationId: acceptedWorkplace?.publicOrganizationId ?? null,
                staffUserId: acceptedWorkplace?.staffUserId ?? "",
                staffLogin: accepted.staffLogin,
                membershipId: acceptedWorkplace?.membershipId ?? accepted.organizationId,
                membershipRole: acceptedWorkplace?.membershipRole ?? "OrganizationMember",
                membershipRoleDisplay: role,
                membershipStatus: "Active",
                productRole: acceptedWorkplace?.productRole ?? null,
                productRoleDisplay: accepted.productRoleDisplay,
                branches: acceptedWorkplace?.branches ?? [],
                passwordResetStatus: acceptedWorkplace?.passwordResetStatus ?? null,
                passwordResetRequestId: acceptedWorkplace?.passwordResetRequestId ?? null,
              })
            }
          >
            <LogIn className="size-4 shrink-0" aria-hidden />
            {t("personal.workplaces.login")}
          </Button>
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            size="md"
            shape="auto"
            className="w-full"
            data-testid="personal-workplaces-accepted-view"
            onClick={() => setAccepted(null)}
          >
            {t("personal.workplaces.viewMine")}
          </Button>
        </div>
        <WorkplaceSignInDialog
          workplace={signInWorkplace}
          open={signInWorkplace !== null}
          returnPath="/personal/workplaces"
          onClose={() => setSignInWorkplace(null)}
        />
      </div>
    );
  }

  return (
    <div
      className="personal-page workplaces-page exits-page"
      data-testid="personal-workplaces-page"
      data-design="premium-balanced"
      data-migrated-route="personal-workplaces"
    >
      {pageHeader}

      {visibleActionError ? (
        <p className="m-0 text-[length:var(--exits-text-sm)] text-danger" role="alert">
          {visibleActionError}
        </p>
      ) : null}
      {notice ? (
        <p className="m-0 text-[length:var(--exits-text-sm)]" role="status">
          {notice}
        </p>
      ) : null}

      <section
        className="workplaces-section"
        data-testid="personal-workplaces-list"
        aria-labelledby="personal-workplaces-list-heading"
      >
        <div className="workplaces-section__header">
          <h2 id="personal-workplaces-list-heading" className="workplaces-section__heading">
            <ExitsCardTitleIcon
              icon={BriefcaseBusiness}
              tone="blue"
              data-testid="personal-workplaces-mine-icon"
            />
            <span className="workplaces-section__heading-text">
              {t("personal.workplaces.mineSection")}
            </span>
          </h2>
          <CountBadge
            count={workplaces.length}
            tone="neutral"
            size="sm"
            hideZero={false}
          />
        </div>

        {workplacesQuery.isLoading ? <LoadingSkeleton count={2} label={t("loading.label")} /> : null}
        {workplacesQuery.isError ? (
          <ErrorState
            title={t("error.title")}
            detail={
              workplacesQuery.error instanceof Error
                ? workplacesQuery.error.message
                : t("personal.workplaces.loadError")
            }
          />
        ) : null}
        {workplacesQuery.isSuccess && workplaces.length === 0 ? (
          <EmptyState
            appearance="clean"
            align="center"
            className="personal-notifications-empty"
            icon={<Building2 strokeWidth={1.75} aria-hidden />}
            title={t("personal.workplaces.emptyTitle")}
            detail={t("personal.workplaces.emptyDetail")}
            testId="personal-workplaces-empty"
          />
        ) : null}
        {workplacesQuery.isSuccess && workplaces.length > 0 ? (
          <ExitsCleanList ownInlineInset={false} data-testid="personal-workplaces-clean-list">
            <ExitsCleanListRows>
              {workplaces.map((workplace) => {
                const active = isActiveMembershipStatus(workplace.membershipStatus);
                const resetStatus = workplace.passwordResetStatus;
                const resetApproved = resetStatus === "Approved";
                const resetPending = resetStatus === "Pending";
                return (
                  <ExitsCleanListRow
                    key={workplace.membershipId}
                    className="flex w-full flex-col gap-2"
                    data-testid={`personal-workplace-${workplace.membershipId}`}
                  >
                    <div className="workplaces-row">
                      <PersonAvatar
                        name={workplace.organizationDisplayName}
                        size="directory"
                        soft
                        className="exits-clean-list__avatar"
                      />
                      <div className="workplaces-row__main">
                        <p className="workplaces-row__name">
                          {workplace.organizationDisplayName}
                        </p>
                        <span className="workplaces-row__status">
                          <ExitsStatusIndicator
                            tone={membershipStatusTone(workplace.membershipStatus)}
                            label={membershipStatusLabel(workplace.membershipStatus, t)}
                            testId={`personal-workplace-status-${workplace.membershipId}`}
                          />
                        </span>
                        <p className="workplaces-row__meta">
                          {workplaceMetaLine(workplace, t)}
                        </p>
                      </div>
                      {active && !resetApproved ? (
                        <div className="workplaces-row__actions">
                          <Button
                            type="button"
                            variant="solid"
                            tone="primary"
                            size="sm"
                            shape="auto"
                            disabled={!online}
                            data-testid={`personal-workplace-sign-in-${workplace.membershipId}`}
                            onClick={() => setSignInWorkplace(workplace)}
                          >
                            <LogIn className="size-4 shrink-0" aria-hidden />
                            {t("personal.workplaces.login")}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                    {active && (resetPending || resetApproved) ? (
                      <div className="workplaces-row__reset">
                        {resetPending ? (
                          <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                            {t("personal.workplaces.resetRequested")}
                          </p>
                        ) : null}
                        {resetApproved ? (
                          <>
                            <p className="m-0 text-[length:var(--exits-text-sm)]">
                              {t("personal.workplaces.resetApproved")}
                            </p>
                            <Label
                              htmlFor={`personal-workplace-new-password-${workplace.membershipId}`}
                            >
                              {t("personal.workplaces.newPassword")}
                            </Label>
                            <Input
                              id={`personal-workplace-new-password-${workplace.membershipId}`}
                              type="password"
                              autoComplete="new-password"
                              value={newPassword[workplace.membershipId] ?? ""}
                              onChange={(event) =>
                                setNewPassword((current) => ({
                                  ...current,
                                  [workplace.membershipId]: event.target.value,
                                }))
                              }
                              data-testid={`personal-workplace-new-password-${workplace.membershipId}`}
                            />
                            <Label
                              htmlFor={`personal-workplace-confirm-password-${workplace.membershipId}`}
                            >
                              {t("personal.workplaces.confirmPassword")}
                            </Label>
                            <Input
                              id={`personal-workplace-confirm-password-${workplace.membershipId}`}
                              type="password"
                              autoComplete="new-password"
                              value={confirmPassword[workplace.membershipId] ?? ""}
                              onChange={(event) =>
                                setConfirmPassword((current) => ({
                                  ...current,
                                  [workplace.membershipId]: event.target.value,
                                }))
                              }
                              data-testid={`personal-workplace-confirm-password-${workplace.membershipId}`}
                            />
                            <Button
                              type="button"
                              variant="solid"
                              tone="primary"
                              size="sm"
                              shape="auto"
                              disabled={
                                resettingId === workplace.membershipId ||
                                !online ||
                                !(newPassword[workplace.membershipId] ?? "").trim()
                              }
                              data-testid={`personal-workplace-save-password-${workplace.membershipId}`}
                              onClick={() => void saveResetPassword(workplace)}
                            >
                              {t("personal.workplaces.savePassword")}
                            </Button>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </ExitsCleanListRow>
                );
              })}
            </ExitsCleanListRows>
          </ExitsCleanList>
        ) : null}
      </section>

      <section
        className="workplaces-section"
        data-testid="personal-workplaces-pending"
        aria-labelledby="personal-workplaces-pending-heading"
      >
        <div className="workplaces-section__header">
          <h2 id="personal-workplaces-pending-heading" className="workplaces-section__heading">
            <ExitsCardTitleIcon
              icon={Mail}
              tone="violet"
              data-testid="personal-workplaces-pending-icon"
            />
            <span className="workplaces-section__heading-text">
              {t("personal.workplaces.pendingSection")}
            </span>
          </h2>
          <CountBadge
            count={pending.length}
            tone="neutral"
            size="sm"
            hideZero={false}
          />
        </div>

        {pendingQuery.isLoading ? <LoadingSkeleton count={1} label={t("loading.label")} /> : null}
        {pendingQuery.isError ? (
          <ErrorState
            title={t("error.title")}
            detail={
              pendingQuery.error instanceof Error
                ? pendingQuery.error.message
                : t("staffInvite.personalLoadError")
            }
          />
        ) : null}
        {pendingQuery.isSuccess && pending.length === 0 ? (
          <>
            <EmptyState
              appearance="clean"
              align="center"
              className="workplaces-pending-empty"
              icon={<Mail strokeWidth={1.75} aria-hidden />}
              title={t("personal.workplaces.pendingEmpty")}
              testId="personal-workplaces-pending-empty"
            />
            <div className="workplaces-pending-cta">
              <Button
                asChild
                variant="soft"
                tone="primary"
                size="md"
                shape="auto"
                data-testid="personal-workplaces-view-invitations"
              >
                <Link to="/personal/staff-invitations">
                  <Mail className="size-4 shrink-0" aria-hidden />
                  {t("personal.workplaces.openInvitations")}
                  <ChevronRight className="size-4 shrink-0" aria-hidden />
                </Link>
              </Button>
            </div>
          </>
        ) : null}
        {pendingQuery.isSuccess && pending.length > 0 ? (
          <>
            <ExitsCleanList
              ownInlineInset={false}
              data-testid="personal-workplaces-pending-list"
            >
              <ExitsCleanListRows>
                {pending.map((invitation) => {
                  const orgName =
                    invitation.organizationDisplayName?.trim() || t("staffInvite.thisBusiness");
                  const accepting = acceptForId === invitation.id;
                  const role =
                    invitation.productRoleDisplay ??
                    invitation.productRole ??
                    t("staffInvite.orgRoleStaff");
                  return (
                    <ExitsCleanListRow
                      key={invitation.id}
                      className="flex w-full flex-col gap-2"
                      data-testid={`personal-workplaces-pending-${invitation.id}`}
                    >
                      <div className="workplaces-row">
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
                              <StatusChip tone="warning" appearance="soft">
                                {invitation.status?.trim() || t("people.filter.pending")}
                              </StatusChip>
                              <p className="workplaces-row__meta m-0">{role}</p>
                            </div>
                          }
                        />
                      </div>
                      {accepting ? (
                        <ExitsCleanListRowTrailing className="workplaces-pending-accept">
                          <Label htmlFor={`personal-workplaces-password-${invitation.id}`}>
                            {t("staffInvite.personalPasswordLabel")}
                          </Label>
                          <Input
                            id={`personal-workplaces-password-${invitation.id}`}
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder={t("staffInvite.personalPasswordLabel")}
                            data-testid={`personal-workplaces-password-${invitation.id}`}
                          />
                          <div className="workplaces-pending-accept__pair">
                            <Button
                              type="button"
                              variant="solid"
                              tone="primary"
                              size="sm"
                              shape="auto"
                              className="w-full"
                              disabled={acceptMutation.isPending || !online}
                              data-testid={`personal-workplaces-accept-${invitation.id}`}
                              onClick={() => void onAccept(invitation)}
                            >
                              {acceptMutation.isPending ? (
                                <Loader2 className="size-4 animate-spin" aria-hidden />
                              ) : null}
                              {t("staffInvite.personalAccept")}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              tone="danger"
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
                          </div>
                        </ExitsCleanListRowTrailing>
                      ) : (
                        <ExitsCleanListRowTrailing className="exits-clean-list__trailing--pair">
                          <Button
                            type="button"
                            variant="solid"
                            tone="primary"
                            size="sm"
                            shape="auto"
                            className="w-full"
                            disabled={!online}
                            data-testid={`personal-workplaces-start-accept-${invitation.id}`}
                            onClick={() => {
                              setAcceptForId(invitation.id);
                              setActionError(null);
                            }}
                          >
                            {t("staffInvite.personalAccept")}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            tone="danger"
                            size="sm"
                            shape="auto"
                            className="w-full"
                            disabled={declineMutation.isPending || !online}
                            data-testid={`personal-workplaces-decline-${invitation.id}`}
                            onClick={() => void onDecline(invitation.id)}
                          >
                            {t("staffInvite.personalDecline")}
                          </Button>
                        </ExitsCleanListRowTrailing>
                      )}
                    </ExitsCleanListRow>
                  );
                })}
              </ExitsCleanListRows>
            </ExitsCleanList>
            <div className="workplaces-pending-cta">
              <Button
                asChild
                variant="soft"
                tone="primary"
                size="md"
                shape="auto"
                data-testid="personal-workplaces-view-invitations"
              >
                <Link to="/personal/staff-invitations">
                  <Mail className="size-4 shrink-0" aria-hidden />
                  {t("personal.workplaces.openInvitations")}
                  <ChevronRight className="size-4 shrink-0" aria-hidden />
                </Link>
              </Button>
            </div>
          </>
        ) : null}
      </section>

      <WorkplaceSignInDialog
        workplace={signInWorkplace}
        open={signInWorkplace !== null}
        returnPath="/personal/workplaces"
        onClose={() => setSignInWorkplace(null)}
      />
    </div>
  );
}
