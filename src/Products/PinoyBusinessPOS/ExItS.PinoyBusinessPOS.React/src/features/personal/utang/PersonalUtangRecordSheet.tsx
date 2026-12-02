import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HandCoins, Loader2, Wallet } from "lucide-react";
import type { PersonalContactDto, PersonalDebtRelationshipSummaryDto } from "@/api/platform/personal-utang-client";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsDatePicker } from "@/components/exits/date/ExitsDatePicker";
import { ExitsLargeCurrencyInput } from "@/components/exits/ExitsLargeCurrencyInput";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import { Textarea } from "@/components/shadcn/textarea";
import {
  usePersonalUtangRecordForm,
  type PersonalUtangRecordSuccess,
} from "@/features/personal/utang/usePersonalUtangRecordForm";
import type { UtangRecordDirection } from "@/features/personal/utang/utang-record-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/utang/personal-utang-record-sheet.css";

export type PersonalUtangRecordSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  direction: UtangRecordDirection;
  onDirectionChange?: (direction: UtangRecordDirection) => void;
  contactId: string;
  onContactIdChange?: (contactId: string) => void;
  lockContact?: boolean;
  relatedSummaries?: ReadonlyArray<PersonalDebtRelationshipSummaryDto>;
  testId: string;
  onSuccess?: (result: PersonalUtangRecordSuccess) => void;
};

export function PersonalUtangRecordSheet({
  open,
  onOpenChange,
  direction,
  onDirectionChange,
  contactId,
  onContactIdChange,
  lockContact = false,
  relatedSummaries,
  testId,
  onSuccess,
}: PersonalUtangRecordSheetProps) {
  const { t } = useI18n();
  const footerBtnClass = "personal-utang-record-sheet__footer-btn w-full min-w-0";

  const form = usePersonalUtangRecordForm({
    open,
    direction,
    contactId,
    relatedSummaries,
    onSuccess: (result) => {
      onSuccess?.(result);
      onOpenChange(false);
    },
  });

  const { resetForm } = form;
  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open, resetForm]);

  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) {
          return;
        }
        const input = document.querySelector<HTMLInputElement>(
          `[data-testid="${testId}-amount"]`,
        );
        input?.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [open, testId]);

  const title =
    direction === "lent"
      ? t("personal.utang.recordLent")
      : t("personal.utang.recordBorrowed");

  const directionLabel =
    direction === "lent" ? t("people.detail.iLentAction") : t("people.detail.iOweAction");

  const recordTone = direction === "lent" ? ("success" as const) : ("danger" as const);

  function close() {
    if (form.submitting) {
      return;
    }
    onOpenChange(false);
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !form.submitting) {
          onOpenChange(false);
        }
      }}
      title={title}
      closeLabel={t("people.add.cancel")}
      testId={testId}
      panelId={`${testId}-panel`}
      formTestId={`${testId}-form`}
      dismissible={!form.submitting}
      presentation="sheet-mobile-dialog-desktop"
      className="personal-utang-record-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
      footer={
        <>
          <Button
            type="button"
            variant="solid"
            tone="danger"
            shape="auto"
            size="md"
            className={footerBtnClass}
            disabled={form.submitting}
            data-testid={`${testId}-cancel`}
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant="solid"
            tone={recordTone === "success" ? "success" : "danger"}
            shape="auto"
            size="md"
            className={footerBtnClass}
            disabled={
              form.submitting ||
              form.statusLocked ||
              form.sharePendingBlocked ||
              !form.online ||
              (!lockContact && form.contacts.length === 0)
            }
            data-testid={`${testId}-submit`}
          >
            {form.submitting ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : null}
            {t("personal.utang.recordAction")}
          </Button>
        </>
      }
    >
      <div className="personal-utang-record-sheet__fields pb-3">
        {form.formError ? (
          <Notice tone="danger" testId={`${testId}-error`}>
            {form.formError}
          </Notice>
        ) : null}

        {lockContact && form.selectedContact ? (
          <div className="personal-utang-record-sheet__hero" data-testid={`${testId}-hero`}>
            <PersonAvatar name={form.selectedContact.displayName} size="directory" soft />
            <div className="personal-utang-record-sheet__hero-copy">
              <p className="personal-utang-record-sheet__hero-name">{form.selectedContact.displayName}</p>
              <p
                className="personal-utang-record-sheet__hero-direction"
                data-direction={direction}
              >
                {direction === "lent" ? (
                  <HandCoins className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                ) : (
                  <Wallet className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                )}
                {directionLabel}
              </p>
            </div>
          </div>
        ) : null}

        {!lockContact ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor={`${testId}-contact`}>{t("personal.utang.person")}</Label>
            <ExitsSelect
              id={`${testId}-contact`}
              value={contactId}
              placeholder={t("personal.utang.choosePerson")}
              options={form.contacts.map((contact: PersonalContactDto) => ({
                value: contact.id,
                label: contact.displayName,
              }))}
              onChange={(next) => onContactIdChange?.(next)}
              testId={`${testId}-contact`}
              menuLabel={t("personal.utang.person")}
            />
          </div>
        ) : null}

        {form.existingSharedWithMe && !form.ownedActiveForDirection ? (
          <Notice
            tone="info"
            title={t("personal.utang.existingSharedRecordTitle")}
            actionPlacement="below-end"
            testId={`${testId}-shared-exists-hint`}
            action={
              <Button
                asChild
                variant="ghost"
                tone="info"
                shape="auto"
                size="sm"
                className="gap-1"
              >
                <Link
                  to={`/personal/utang/relationships/${form.existingSharedWithMe.id}`}
                  data-testid={`${testId}-view-shared-record`}
                >
                  {t("personal.utang.viewSharedRecord")}
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              </Button>
            }
          >
            {t("personal.utang.existingSharedRecordBody").replace(
              "{name}",
              form.selectedName,
            )}
          </Notice>
        ) : null}

        <ExitsLargeCurrencyInput
          id={`${testId}-amount`}
          label={t("personal.utang.amount")}
          labelRequired
          shape="auto"
          value={form.amount}
          testId={`${testId}-amount`}
          onChange={(event) =>
            form.setAmount(form.normalizeAmountTyping(event.target.value))
          }
          onFocus={() => {
            if ((form.parseMoneyAmountInput(form.amount) ?? 0) === 0) {
              form.setAmount("");
            }
          }}
          onBlur={() => {
            form.setAmount(
              form.formatMoneyAmountInput(form.parseMoneyAmountInput(form.amount) ?? 0),
            );
          }}
        />

        <div className="personal-utang-record-sheet__date-row">
          <ExitsDatePicker
            label={t("personal.utang.transactionDate")}
            value={form.transactionDate}
            onChange={form.setTransactionDate}
            testId={`${testId}-transaction`}
          />
          <ExitsDatePicker
            label={t("personal.utang.dueDate")}
            value={form.dueDate}
            onChange={form.setDueDate}
            clearable
            testId={`${testId}-due`}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={`${testId}-purpose`} required className="text-sm font-medium">
            {t("personal.utang.purpose")}
          </Label>
          <Textarea
            id={`${testId}-purpose`}
            className="min-h-16"
            shape="soft"
            value={form.notes}
            maxLength={form.notesMaxLength}
            data-testid={`${testId}-notes`}
            onChange={(event) => form.setNotes(event.target.value)}
          />
        </div>

        {form.selectedLinked && contactId ? (
          <div
            className="flex min-w-0 items-start gap-3 text-sm"
            data-testid={`${testId}-share-toggle`}
          >
            <Switch
              checked={form.shareWithCounterparty}
              onCheckedChange={form.setShareWithCounterparty}
              data-testid={`${testId}-share-checkbox`}
              aria-label={t("personal.utang.shareWithPerson").replace("{name}", form.selectedName)}
            />
            <span className="min-w-0">
              <span className="font-medium">
                {t("personal.utang.shareWithPerson").replace("{name}", form.selectedName)}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {form.shareWithCounterparty
                  ? t("personal.utang.shareOnHint").replace("{name}", form.selectedName)
                  : t("personal.utang.shareOffHint")}
              </span>
            </span>
          </div>
        ) : contactId && !form.selectedLinked ? (
          <p className="m-0 text-sm text-muted-foreground" data-testid={`${testId}-private-hint`}>
            {t("personal.utang.privateSaveHint")}
          </p>
        ) : null}

        {!lockContact && onDirectionChange ? (
          <Button
            type="button"
            variant="soft"
            tone="neutral"
            size="md"
            shape="auto"
            data-testid={`${testId}-toggle-direction`}
            onClick={() => onDirectionChange(direction === "lent" ? "borrowed" : "lent")}
          >
            {direction === "lent"
              ? t("personal.utang.switchToRecordOwe")
              : t("personal.utang.switchToRecordLent")}
          </Button>
        ) : null}

        {!form.online ? (
          <p className="m-0 text-sm text-muted-foreground" data-testid={`${testId}-offline`}>
            {form.willShare
              ? t("personal.utang.shareRequiresOnline")
              : t("offline.requiredPersonalUtangRecord")}
          </p>
        ) : null}
      </div>
    </ExitsFormSheet>
  );
}