import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn } from "lucide-react";
import {
  requestWorkplacePasswordReset,
  type PersonalWorkplaceWire,
} from "@/api/platform/personal-workplaces-client";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsStatusIndicator } from "@/components/exits/ExitsStatusIndicator";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  businessStaffSignInUrl,
  navigateToBusinessUrl,
} from "@/business-handoff/business-app-origin";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import "@/features/personal/workplaces/workplace-sign-in-sheet.css";

function isActiveMembershipStatus(status: string): boolean {
  return status.trim().localeCompare("Active", undefined, { sensitivity: "accent" }) === 0;
}

function membershipStatusTone(status: string): ExitsSemanticTone {
  const normalized = status.trim().toLowerCase();
  if (normalized === "active") return "success";
  if (normalized === "suspended") return "warning";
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

/**
 * Workplace access from Pinoy One. Organization staff are separate identities that sign in on
 * Business with their generated staff login; Pinoy One never signs staff in or swaps its own
 * Consumer session for a staff session.
 */
export function WorkplaceSignInDialog({
  workplace,
  open,
  onClose,
}: {
  workplace: PersonalWorkplaceWire | null;
  open: boolean;
  onClose: () => void;
  returnPath?: string;
}) {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!open || !workplace) {
      return;
    }
    setError(null);
    setNotice(null);
  }, [open, workplace]);

  if (!workplace) {
    return null;
  }

  const resetPending = workplace.passwordResetStatus === "Pending";
  const metaLine = `${roleLabel(workplace, t)} · ${branchLabel(workplace, t)}`;

  async function onForgot() {
    if (!online || !workplace || resetPending) {
      return;
    }
    setError(null);
    setNotice(null);
    setResetting(true);
    const result = await requestWorkplacePasswordReset(workplace.membershipId);
    setResetting(false);
    if (!result.ok) {
      setError(result.body?.detail ?? t("personal.workplaces.resetRequested"));
      return;
    }
    setNotice(t("personal.workplaces.resetRequestSent"));
    await queryClient.invalidateQueries({ queryKey: ["personal", "workplaces"] });
  }

  const staffLogin = workplace.staffLogin;
  const businessSignInUrl = businessStaffSignInUrl(staffLogin);

  function close() {
    onClose();
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          close();
        }
      }}
      title={t("personal.workplaces.signInTitle")}
      closeLabel={t("personal.install.close")}
      testId="workplace-sign-in-dialog"
      panelId="workplace-sign-in-dialog-panel"
      formTestId="workplace-sign-in-form"
      presentation="sheet-mobile-dialog-desktop"
      className="workplace-sign-in-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        if (online) {
          navigateToBusinessUrl(businessSignInUrl);
        }
      }}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            size="md"
            shape="auto"
            className="workplace-sign-in-sheet__footer-btn"
            data-testid="workplace-sign-in-cancel"
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            className="workplace-sign-in-sheet__footer-btn"
            disabled={!online}
            data-testid="workplace-sign-in-submit"
          >
            <LogIn className="size-[1.125rem] shrink-0" aria-hidden />
            {t("personal.workplaces.continueToBusiness")}
          </Button>
        </>
      }
    >
      <div className="workplace-sign-in-sheet__content">
        <div className="workplace-sign-in-sheet__hero" data-testid="workplace-sign-in-hero">
          <PersonAvatar
            name={workplace.organizationDisplayName}
            soft
            className="size-12 text-base"
          />
          <div className="workplace-sign-in-sheet__hero-copy">
            <p className="workplace-sign-in-sheet__name">{workplace.organizationDisplayName}</p>
            <p className="workplace-sign-in-sheet__meta">{metaLine}</p>
            <ExitsStatusIndicator
              tone={membershipStatusTone(workplace.membershipStatus)}
              label={membershipStatusLabel(workplace.membershipStatus, t)}
              testId="workplace-sign-in-status"
            />
          </div>
        </div>

        <div className="workplace-sign-in-sheet__fields">
          <div className="workplace-sign-in-sheet__field">
            <Label htmlFor="workplace-sign-in-username">
              {t("personal.workplaces.username")}
            </Label>
            <Input
              id="workplace-sign-in-username"
              name="username"
              value={staffLogin}
              readOnly
              shape="auto"
              size="md"
              focusMotion="auto"
              data-testid="workplace-sign-in-username"
            />
            <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
              {t("personal.workplaces.businessSignInHint")}
            </p>
            {resetPending ? (
              <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                {t("personal.workplaces.resetRequested")}
              </p>
            ) : (
              <div className="workplace-sign-in-sheet__forgot-row">
                <Button
                  type="button"
                  variant="ghost"
                  tone="primary"
                  size="sm"
                  shape="auto"
                  disabled={resetting || !online}
                  data-testid="workplace-sign-in-forgot"
                  onClick={() => void onForgot()}
                >
                  {t("personal.workplaces.forgotPassword")}
                </Button>
              </div>
            )}
          </div>

          {notice ? <Notice tone="success">{notice}</Notice> : null}
          {error ? <Notice tone="danger">{error}</Notice> : null}
        </div>
      </div>
    </ExitsFormSheet>
  );
}
