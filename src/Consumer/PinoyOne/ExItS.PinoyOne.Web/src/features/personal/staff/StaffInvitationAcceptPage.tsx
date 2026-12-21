import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  acceptInvitationAnonymous,
  acceptInvitationAsPersonal,
  INVITATION_PERSONAL_EMAIL_UNVERIFIED,
  INVITATION_REQUIRES_AUTHENTICATED_PERSONAL,
  type AcceptInvitationResultWire,
} from "@/api/platform/staff-invitation-client";
import { ErrorState } from "@/components/exits/ErrorState";
import { PageHeader } from "@/components/exits/PageHeader";
import { StatusChip } from "@/components/exits/StatusChip";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useI18n } from "@/i18n/I18nProvider";
import { sessionAccountClass } from "@/session/account-class";
import { useSession } from "@/session/SessionProvider";

export function StaffInvitationAcceptPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { status: sessionStatus, session, signOut } = useSession();
  const tokenFromQuery = useMemo(() => (params.get("token") ?? "").trim(), [params]);

  const [token, setToken] = useState(tokenFromQuery);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresPersonal, setRequiresPersonal] = useState(false);
  const [success, setSuccess] = useState<AcceptInvitationResultWire | null>(null);

  const accountClass = sessionAccountClass(session);
  const isPersonal = sessionStatus === "authenticated" && accountClass === "Personal";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setRequiresPersonal(false);

    const body = { token: token.trim(), password };
    const result = isPersonal
      ? await acceptInvitationAsPersonal(body)
      : await acceptInvitationAnonymous(body);

    setSubmitting(false);
    if (!result.ok) {
      const code = result.body?.errorCode;
      if (code === INVITATION_REQUIRES_AUTHENTICATED_PERSONAL) {
        setRequiresPersonal(true);
        setError(result.body?.detail ?? t("staffAccept.requiresPersonal"));
        return;
      }
      if (code === INVITATION_PERSONAL_EMAIL_UNVERIFIED) {
        setError(result.body?.detail ?? t("staffAccept.unverifiedEmail"));
        return;
      }
      setError(result.body?.detail ?? t("staffAccept.error"));
      return;
    }

    setSuccess(result.result);
    setPassword("");
  }

  if (success) {
    return (
      <div
        className="personal-page exits-page flex min-w-0 flex-col gap-3"
        data-testid="staff-accept-success"
        data-design="premium-balanced"
        data-migrated-route="personal-staff-invitation-accept"
      >
        <PageHeader
          title={t("staffAccept.successTitle")}
          description={t("staffAccept.successLede")}
        />
        <StatusChip tone="success" appearance="soft">
          {t("staffAccept.successBadge")}
        </StatusChip>
        <section className="catalog-form-section exits-animate-panel personal-section flex flex-col gap-3">
          <p className="m-0">
            <span className="font-semibold">{t("staffAccept.orgLabel")}: </span>
            {success.organizationDisplayName}
          </p>
          <p className="m-0">
            <span className="font-semibold">{t("staffAccept.contactLabel")}: </span>
            {success.contactEmail}
          </p>
          <p className="m-0 break-all" data-testid="staff-login-value">
            <span className="font-semibold">{t("staffAccept.staffLoginLabel")}: </span>
            {success.staffLogin}
          </p>
          <p className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
            {t("staffAccept.separateCredentials")}
          </p>
          <Button
            type="button"
            variant="solid"
            tone="primary"
            shape="auto"
            className="w-full sm:w-auto"
            onClick={() => {
              void (async () => {
                if (sessionStatus === "authenticated") {
                  await signOut();
                }
                navigate("/sign-in", {
                  replace: true,
                  state: { staffLoginHint: success.staffLogin },
                });
              })();
            }}
          >
            {t("staffAccept.signInStaff")}
          </Button>
        </section>
      </div>
    );
  }

  return (
    <div
      className="personal-page exits-page flex min-w-0 flex-col gap-3"
      data-testid="staff-accept-page"
      data-design="premium-balanced"
      data-migrated-route="personal-staff-invitation-accept"
    >
      <PageHeader title={t("staffAccept.title")} description={t("staffAccept.lede")} />
      <StatusChip tone="info" appearance="soft">
        {isPersonal ? t("staffAccept.modePersonal") : t("staffAccept.modeAnonymous")}
      </StatusChip>
      {error ? <ErrorState title={t("error.title")} detail={error} /> : null}
      {requiresPersonal ? (
        <div data-testid="staff-accept-requires-personal">
          <section className="catalog-form-section exits-animate-panel personal-section flex flex-col gap-3">
            <p className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed">
              {t("staffAccept.requiresPersonalDetail")}
            </p>
            <Button asChild variant="solid" tone="primary" shape="auto" className="w-full sm:w-auto">
              <Link
                to="/sign-in"
                state={{ from: `/personal/invitations/accept?token=${encodeURIComponent(token)}` }}
              >
                {t("staffAccept.signInPersonal")}
              </Link>
            </Button>
          </section>
        </div>
      ) : null}
      <section className="catalog-form-section exits-animate-panel personal-section">
        <form className="flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="staff-accept-token">{t("staffAccept.tokenLabel")}</Label>
            <Input
              id="staff-accept-token"
              name="token"
              value={token}
              required
              shape="auto"
              size="md"
              focusMotion="auto"
              data-testid="staff-accept-token"
              onChange={(event) => setToken(event.target.value)}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="staff-accept-password">{t("staffAccept.passwordLabel")}</Label>
            <Input
              id="staff-accept-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              required
              shape="auto"
              size="md"
              focusMotion="auto"
              data-testid="staff-accept-password"
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <p className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
            {t("staffAccept.passwordHint")}
          </p>
          <Button
            type="submit"
            variant="solid"
            tone="primary"
            shape="auto"
            className="w-full sm:w-auto"
            disabled={submitting}
            data-testid="staff-accept-submit"
          >
            {submitting ? t("staffAccept.submitting") : t("staffAccept.submit")}
          </Button>
        </form>
      </section>
    </div>
  );
}
