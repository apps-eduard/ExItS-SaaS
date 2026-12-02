"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Info, Loader2 } from "lucide-react";
import type { ButtonTone } from "@/features/ui-standards/button-appearance-global-default";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/alert-dialog";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-confirm-dialog.css";

export type ExitsConfirmVariant = "default" | "info" | "warning" | "danger" | "success";

export type ExitsConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ExitsConfirmVariant;
  icon?: LucideIcon;
  supporting?: ReactNode;
  pending?: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

function confirmButtonTone(variant: ExitsConfirmVariant): ButtonTone {
  switch (variant) {
    case "danger":
      return "danger";
    case "warning":
      return "warning";
    case "success":
      return "success";
    case "info":
    case "default":
    default:
      return "primary";
  }
}

/**
 * Authoritative ExItS confirmation dialog.
 * Pages supply copy, variant, icon, supporting panel, and callbacks only.
 */
export function ExitsConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  variant = "default",
  icon,
  supporting,
  pending = false,
  confirmDisabled = false,
  onConfirm,
  children,
  className,
  "data-testid": testId = "exits-confirm-dialog",
}: ExitsConfirmDialogProps) {
  const Icon = icon ?? Info;
  const cancel = buttonPropsFromActionPreset("cancel");
  const confirmTone = confirmButtonTone(variant);
  const destructive = variant === "danger";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn("exits-confirm-dialog", className)}
        data-testid={testId}
        data-variant={variant}
        onOpenAutoFocus={(event) => {
          if (!destructive) {
            return;
          }
          event.preventDefault();
          const root = event.currentTarget as HTMLElement;
          root.querySelector<HTMLButtonElement>("[data-exits-confirm-cancel]")?.focus();
        }}
      >
        <AlertDialogHeader className="exits-confirm-dialog__header items-center gap-4 text-center sm:place-items-center sm:text-center">
          <span className="exits-confirm-dialog__icon" data-variant={variant} aria-hidden>
            <Icon strokeWidth={2} />
          </span>
          <AlertDialogTitle className="exits-confirm-dialog__title">{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <p className="exits-confirm-dialog__description">{description}</p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {supporting ? <div className="exits-confirm-dialog__support">{supporting}</div> : null}
        {children}
        <AlertDialogFooter className="exits-confirm-dialog__footer">
          <AlertDialogCancel
            data-exits-confirm-cancel=""
            disabled={pending}
            className="exits-confirm-dialog__footer-btn"
            variant={cancel?.variant ?? "outline"}
            tone={cancel?.tone ?? "neutral"}
            size="md"
          >
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={pending || confirmDisabled}
            className="exits-confirm-dialog__footer-btn"
            variant="solid"
            tone={confirmTone}
            size="md"
            onClick={(event) => {
              event.preventDefault();
              if (pending || confirmDisabled) {
                return;
              }
              onConfirm();
            }}
          >
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {pending ? "Working…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
