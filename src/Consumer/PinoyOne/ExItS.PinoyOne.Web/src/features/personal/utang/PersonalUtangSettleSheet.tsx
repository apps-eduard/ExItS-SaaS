import { Check, Loader2 } from "lucide-react";
import { ExitsAmountTransitionPanel } from "@/components/exits/ExitsAmountTransitionPanel";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { Notice } from "@/components/exits/Notice";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { Textarea } from "@/components/shadcn/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/personal/utang/personal-utang-finance-sheets.css";

export type PersonalUtangSettleSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settleAmount: number;
  shared: boolean;
  note: string;
  onNoteChange: (note: string) => void;
  noteMaxLength: number;
  error: string | null;
  busy: boolean;
  confirmDisabled: boolean;
  onConfirm: () => void;
};

/**
 * Settle this Utang — ExitsFormSheet (floating mobile / centered desktop).
 * Preserves settlement calculations; presentation only.
 */
export function PersonalUtangSettleSheet({
  open,
  onOpenChange,
  settleAmount,
  shared,
  note,
  onNoteChange,
  noteMaxLength,
  error,
  busy,
  confirmDisabled,
  onConfirm,
}: PersonalUtangSettleSheetProps) {
  const { t } = useI18n();
  const footerBtnClass = "personal-utang-finance-sheet__footer-btn w-full min-w-0";

  function close() {
    if (busy) return;
    onOpenChange(false);
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onOpenChange(false);
      }}
      title={t("personal.utang.settleTitle")}
      closeLabel={t("personal.utang.closeRecordDialog")}
      testId="utang-settle-dialog"
      panelId="utang-settle-dialog-panel"
      formTestId="utang-settle-form"
      dismissible={!busy}
      presentation="sheet-mobile-dialog-desktop"
      className="personal-utang-finance-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm();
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
            disabled={busy}
            data-testid="utang-settle-cancel"
            onClick={close}
          >
            {t("personal.utang.cancelEdit")}
          </Button>
          <Button
            type="submit"
            variant="solid"
            tone="primary"
            shape="auto"
            size="md"
            className={footerBtnClass}
            disabled={confirmDisabled || busy}
            data-testid="utang-settle-confirm"
          >
            {busy ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : (
              <Check className="size-4 shrink-0" aria-hidden />
            )}
            {t("personal.utang.settleConfirm")}
          </Button>
        </>
      }
    >
      <div
        className="personal-utang-finance-sheet__fields pb-3"
        data-testid="utang-settle-panel"
      >
        <ExitsAmountTransitionPanel
          fromLabel={t("personal.utang.settleAmount")}
          toLabel={t("personal.utang.settleAfter")}
          fromAmount={settleAmount}
          toAmount={0}
          tone="primary"
          data-testid="utang-settle-summary"
        />
        <p className="personal-utang-finance-sheet__hint">
          {shared
            ? t("personal.utang.settleSharedHint")
            : t("personal.utang.settlePrivateHint")}
        </p>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor="utang-settle-note" required>
            {t("personal.utang.settleNote")}
          </Label>
          <Textarea
            id="utang-settle-note"
            data-testid="utang-settle-note"
            shape="soft"
            value={note}
            maxLength={noteMaxLength}
            required
            aria-required="true"
            onChange={(event) => onNoteChange(event.target.value)}
          />
        </div>
        {error ? <Notice tone="danger">{error}</Notice> : null}
      </div>
    </ExitsFormSheet>
  );
}
