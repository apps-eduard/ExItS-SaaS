import { IdCard, Loader2, UserPlus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useCreateContactMutation } from "@/features/personal/people-queries";
import { useI18n } from "@/i18n/I18nProvider";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import "@/features/personal/people-add-sheets.css";

type AddLocalPersonDrawerProps = {
  open: boolean;
  onClose: () => void;
  onSwitchToExits?: () => void;
};

/**
 * Add local person — floating Form Sheet with Unified Field Foundation.
 */
export function AddLocalPersonDrawer({
  open,
  onClose,
  onSwitchToExits,
}: AddLocalPersonDrawerProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const createMutation = useCreateContactMutation();
  const phoneId = useId();
  const emailId = useId();
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [nameInvalid, setNameInvalid] = useState(false);
  const [saving, setSaving] = useState(false);

  const cancelProps = buttonPropsFromActionPreset("cancel");
  const addProps = buttonPropsFromActionPreset("add");

  useEffect(() => {
    if (!open) {
      return;
    }
    setDisplayName("");
    setPhone("");
    setEmail("");
    setError(null);
    setNameInvalid(false);
    const outer = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById("person-display-name")?.focus();
      });
    });
    return () => window.cancelAnimationFrame(outer);
  }, [open]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const name = displayName.trim();
    if (!name) {
      setNameInvalid(true);
      setError(t("people.localAdd.nameRequired"));
      return;
    }
    setNameInvalid(false);
    setSaving(true);
    try {
      const contact = await createMutation.mutateAsync({
        displayName: name,
        phone: phone.trim() || null,
        email: email.trim() || null,
      });
      onClose();
      void navigate(`/personal/people/${contact.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error.body"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !saving) {
          onClose();
        }
      }}
      title={t("people.addLocal")}
      closeLabel={t("people.add.cancel")}
      panelId="people-add-local-sheet"
      testId="people-add-dialog"
      formTestId="person-form-page"
      dismissible={!saving}
      onSubmit={(event) => void onSubmit(event)}
      className="people-add-form-sheet"
      footer={
        <>
          <Button
            type="button"
            variant={cancelProps?.variant ?? "outline"}
            tone={cancelProps?.tone ?? "neutral"}
            motion={cancelProps?.motion}
            data-testid="person-add-cancel"
            disabled={saving}
            onClick={onClose}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant={addProps?.variant ?? "solid"}
            tone={addProps?.tone ?? "primary"}
            data-testid="person-save"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                {t("people.saving")}
              </>
            ) : (
              <>
                <UserPlus className="size-4 shrink-0" aria-hidden />
                {t("people.add.confirm")}
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="people-add-form-sheet__content flex min-w-0 flex-col gap-4">
        <div className="people-add-form-sheet__avatar" aria-hidden>
          <PersonAvatar name={displayName.trim() || "?"} size="lg" soft />
        </div>

        {onSwitchToExits ? (
          <Notice tone="info" testId="people-add-local-hint">
            {t("people.formLedeWalkIn")}{" "}
            <button
              type="button"
              className="inline-flex items-center gap-1 align-baseline font-semibold text-primary"
              data-testid="people-add-switch-exits"
              disabled={saving}
              onClick={onSwitchToExits}
            >
              <IdCard className="size-4 shrink-0" aria-hidden />
              {t("people.addExits")}
            </button>
          </Notice>
        ) : null}

        {error ? (
          <Notice tone="danger" testId="people-add-error">
            {error}
          </Notice>
        ) : null}

        <div className="people-add-form-sheet__fields flex min-w-0 flex-col gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="person-display-name" required>
              {t("people.displayName")}
            </Label>
            <Input
              id="person-display-name"
              name="personDisplayName"
              data-testid="person-display-name"
              autoComplete="name"
              value={displayName}
              disabled={saving}
              required
              aria-required
              aria-invalid={nameInvalid || undefined}
              placeholder={t("people.localAdd.nameHint")}
              onChange={(event) => {
                setDisplayName(event.target.value);
                if (nameInvalid && event.target.value.trim()) {
                  setNameInvalid(false);
                }
              }}
            />
            {nameInvalid ? (
              <p className="m-0 text-xs text-destructive" role="alert">
                {t("people.localAdd.nameRequired")}
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={phoneId}>{t("people.localAdd.phone")}</Label>
            <Input
              id={phoneId}
              name="personPhone"
              data-testid="person-phone"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              disabled={saving}
              placeholder={t("people.localAdd.phoneHint")}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={emailId}>{t("people.localAdd.email")}</Label>
            <Input
              id={emailId}
              name="personEmail"
              data-testid="person-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              disabled={saving}
              placeholder={t("people.localAdd.emailHint")}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>
      </div>
    </ExitsFormSheet>
  );
}
