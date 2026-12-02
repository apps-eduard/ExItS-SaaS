import { useId } from "react";
import { Notice } from "@/components/exits/Notice";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useI18n } from "@/i18n/I18nProvider";

export type EditLocalContactFormFieldsProps = {
  displayName: string;
  onDisplayNameChange: (value: string) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  disabled?: boolean;
  nameInvalid?: boolean;
  onNameInput?: () => void;
  error?: string | null;
  testIdPrefix?: string;
  nameInputId?: string;
  autoFocusName?: boolean;
};

/**
 * Shared Edit contact field group — Unified Field Foundation (Contact Details + authorized entry points).
 */
export function EditLocalContactFormFields({
  displayName,
  onDisplayNameChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  disabled = false,
  nameInvalid = false,
  onNameInput,
  error,
  testIdPrefix = "utang-edit-contact",
  nameInputId = "utang-edit-contact-name",
  autoFocusName = false,
}: EditLocalContactFormFieldsProps) {
  const { t } = useI18n();
  const phoneId = useId();
  const emailId = useId();

  return (
    <div className="edit-local-contact-sheet__fields flex min-w-0 flex-col gap-3">
      {error ? (
        <Notice tone="danger" testId={`${testIdPrefix}-error`}>
          {error}
        </Notice>
      ) : null}

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={nameInputId} required>
          {t("people.displayName")}
        </Label>
        <Input
          id={nameInputId}
          name="contactDisplayName"
          data-testid={`${testIdPrefix}-name`}
          autoComplete="name"
          value={displayName}
          disabled={disabled}
          required
          aria-required
          aria-invalid={nameInvalid || undefined}
          autoFocus={autoFocusName}
          onChange={(event) => {
            onDisplayNameChange(event.target.value);
            onNameInput?.();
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
          name="contactPhone"
          data-testid={`${testIdPrefix}-phone`}
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          disabled={disabled}
          onChange={(event) => onPhoneChange(event.target.value)}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={emailId}>{t("people.localAdd.email")}</Label>
        <Input
          id={emailId}
          name="contactEmail"
          data-testid={`${testIdPrefix}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          disabled={disabled}
          onChange={(event) => onEmailChange(event.target.value)}
        />
      </div>
    </div>
  );
}