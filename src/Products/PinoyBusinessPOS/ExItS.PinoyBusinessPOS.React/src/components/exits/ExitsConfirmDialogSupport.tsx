import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

export type ExitsConfirmDialogSupportProps = {
  children: ReactNode;
  /** Defaults to ShieldCheck — used for financial / preservation notices. */
  icon?: LucideIcon;
};

/** Locked supporting panel row for `ExitsConfirmDialog` (leading icon + copy). */
export function ExitsConfirmDialogSupport({
  children,
  icon: Icon = ShieldCheck,
}: ExitsConfirmDialogSupportProps) {
  return (
    <span className="exits-confirm-dialog__support-inner">
      <Icon className="exits-confirm-dialog__support-icon" strokeWidth={2} aria-hidden />
      <span className="exits-confirm-dialog__support-copy">{children}</span>
    </span>
  );
}