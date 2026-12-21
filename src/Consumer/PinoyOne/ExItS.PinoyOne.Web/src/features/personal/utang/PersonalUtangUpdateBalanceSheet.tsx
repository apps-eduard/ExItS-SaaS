import type { FormEvent, ReactNode } from "react";
import { HandCoins, Loader2, Wallet } from "lucide-react";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import "@/features/personal/utang/personal-utang-finance-sheets.css";

export type PersonalUtangUpdateBalanceSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  personName: string;
  /** lent | borrowed perspective for direction chrome */
  direction: "lent" | "borrowed";
  directionLabel: string;
  /** Displayed current / projected balance. */
  balance: number;
  balanceChanged?: boolean;
  busy: boolean;
  submitDisabled: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  children: ReactNode;
};

/**
 * Update Balance — ExitsFormSheet (floating mobile / centered desktop).
 * Compact contact hero; form fields supplied by caller (preserves entry logic).
 */
export function PersonalUtangUpdateBalanceSheet({
  open,
  onOpenChange,
  personName,
  direction,
  directionLabel,
  balance,
  balanceChanged = false,
  busy,
  submitDisabled,
  onSubmit,
  onCancel,
  children,
}: PersonalUtangUpdateBalanceSheetProps) {
  const { t } = useI18n();
  const footerBtnClass = "personal-utang-finance-sheet__footer-btn w-full min-w-0";

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onOpenChange(false);
      }}
      title={t("personal.utang.qaUpdateBalance")}
      closeLabel={t("personal.utang.closeRecordDialog")}
      testId="utang-entry-dialog"
      panelId="utang-entry-dialog-panel"
      formTestId="utang-entry-form"
      dismissible={!busy}
      presentation="sheet-mobile-dialog-desktop"
      className="personal-utang-finance-sheet"
      onSubmit={onSubmit}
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
            data-testid="utang-entry-cancel"
            onClick={onCancel}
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
            disabled={submitDisabled || busy}
            data-testid="utang-entry-submit"
          >
            {busy ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            ) : null}
            {t("personal.utang.saveEntry")}
          </Button>
        </>
      }
    >
      <div className="personal-utang-finance-sheet__fields pb-3">
        <div
          className="personal-utang-finance-sheet__hero"
          data-testid="utang-entry-dialog-head"
        >
          <PersonAvatar name={personName} size="directory" soft />
          <div className="personal-utang-finance-sheet__hero-copy">
            <p className="personal-utang-finance-sheet__hero-name">{personName}</p>
            <div className="personal-utang-finance-sheet__hero-meta">
              <p
                className="personal-utang-finance-sheet__hero-direction"
                data-direction={direction}
              >
                {direction === "lent" ? (
                  <HandCoins className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                ) : (
                  <Wallet className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
                )}
                {directionLabel}
              </p>
              <span
                className="personal-utang-finance-sheet__hero-balance"
                data-changed={balanceChanged ? "true" : undefined}
              >
                <MoneyDisplay
                  amount={balance}
                  className={cn(
                    "utang-entry-dialog__amount",
                    balanceChanged && "utang-entry-dialog__amount--changed",
                  )}
                  testId="utang-entry-dialog-balance"
                />
              </span>
            </div>
          </div>
        </div>
        {children}
      </div>
    </ExitsFormSheet>
  );
}
