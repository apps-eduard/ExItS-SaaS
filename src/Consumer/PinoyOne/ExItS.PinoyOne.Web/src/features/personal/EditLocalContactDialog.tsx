import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { EditLocalContactFormFields } from "@/features/personal/EditLocalContactFormFields";
import {
  useEditLocalContactForm,
  type EditLocalContactModel,
} from "@/features/personal/useEditLocalContactForm";
import { useI18n } from "@/i18n/I18nProvider";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import "@/features/personal/edit-local-contact-sheet.css";

const footerBtnClass = "edit-local-contact-sheet__footer-btn w-full min-w-0";

export type EditLocalContactDialogProps = {
  open: boolean;
  contact: EditLocalContactModel;
  onOpenChange: (open: boolean) => void;
  testId?: string;
  panelId?: string;
};

/**
 * Shared Edit contact Form Sheet — Contact Details Options and authorized entry points.
 */
export function EditLocalContactDialog({
  open,
  contact,
  onOpenChange,
  testId = "utang-edit-contact-dialog",
  panelId = "edit-local-contact-sheet",
}: EditLocalContactDialogProps) {
  const { t } = useI18n();
  const form = useEditLocalContactForm(contact, open);
  const cancelProps = buttonPropsFromActionPreset("cancel");
  const saveProps = buttonPropsFromActionPreset("save");

  useEffect(() => {
    if (!open || form.saving) {
      return;
    }
    const outer = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById("utang-edit-contact-name")?.focus();
      });
    });
    return () => window.cancelAnimationFrame(outer);
  }, [open, form.saving]);

  function close() {
    if (!form.saving) {
      onOpenChange(false);
    }
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          close();
        }
      }}
      title={t("people.edit.title")}
      closeLabel={t("people.add.cancel")}
      testId={testId}
      panelId={panelId}
      formTestId={`${testId}-form`}
      dismissible={!form.saving}
      presentation="sheet-mobile-dialog-desktop"
      className="edit-local-contact-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit(() => onOpenChange(false));
      }}
      footer={
        <>
          <Button
            type="button"
            variant={cancelProps?.variant ?? "outline"}
            tone={cancelProps?.tone ?? "neutral"}
            motion={cancelProps?.motion}
            size="md"
            shape="auto"
            className={footerBtnClass}
            disabled={form.saving}
            data-testid="utang-edit-contact-cancel"
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant={saveProps?.variant ?? "solid"}
            tone={saveProps?.tone ?? "primary"}
            motion={saveProps?.motion}
            size="md"
            shape="auto"
            className={footerBtnClass}
            disabled={form.saving}
            data-testid="utang-edit-contact-save"
          >
            {form.saving ? (
              <>
                <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
                {t("people.edit.saving")}
              </>
            ) : (
              t("people.edit.save")
            )}
          </Button>
        </>
      }
    >
      <div className="edit-local-contact-sheet__content pb-3">
        <div className="edit-local-contact-sheet__hero" data-testid={`${testId}-hero`}>
          <PersonAvatar name={form.displayName.trim() || contact.displayName} size="directory" soft />
          <p className="edit-local-contact-sheet__hero-name">
            {form.displayName.trim() || contact.displayName}
          </p>
        </div>

        <EditLocalContactFormFields
          displayName={form.displayName}
          onDisplayNameChange={form.setDisplayName}
          phone={form.phone}
          onPhoneChange={form.setPhone}
          email={form.email}
          onEmailChange={form.setEmail}
          disabled={form.saving}
          nameInvalid={form.nameInvalid}
          error={form.error}
          onNameInput={() => {
            if (form.nameInvalid && form.displayName.trim()) {
              form.setNameInvalid(false);
            }
          }}
        />
      </div>
    </ExitsFormSheet>
  );
}