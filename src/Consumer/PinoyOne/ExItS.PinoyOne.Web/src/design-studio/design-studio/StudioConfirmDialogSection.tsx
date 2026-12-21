import { useState } from "react";
import { Info, RotateCcw, ShieldAlert, Trash2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  ExitsConfirmDialog,
  type ExitsConfirmVariant,
} from "@/components/exits/ExitsConfirmDialog";
import { ExitsConfirmDialogSupport } from "@/components/exits/ExitsConfirmDialogSupport";

const SAMPLES: {
  variant: ExitsConfirmVariant;
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  icon: typeof Trash2;
  supporting?: React.ReactNode;
}[] = [
  {
    variant: "danger",
    label: "Danger",
    title: "Delete Ana Cruz?",
    description: "You can restore this contact later from Deleted contacts.",
    confirmLabel: "Delete contact",
    icon: Trash2,
    supporting: (
      <ExitsConfirmDialogSupport>Existing financial history will be preserved.</ExitsConfirmDialogSupport>
    ),
  },
  {
    variant: "warning",
    label: "Warning",
    title: "Cannot delete contact",
    description: "Resolve open records and reminders before deleting.",
    confirmLabel: "View records",
    icon: ShieldAlert,
    supporting: <span>2 open records · ₱1,200 receivable · ₱0 payable</span>,
  },
  {
    variant: "success",
    label: "Success",
    title: "Restore Ana Cruz?",
    description: "The contact returns to your active People directory.",
    confirmLabel: "Restore",
    icon: RotateCcw,
  },
  {
    variant: "info",
    label: "Info",
    title: "Send reminder?",
    description: "They will receive a notification about the outstanding balance.",
    confirmLabel: "Send",
    icon: Info,
  },
];

export function StudioConfirmDialogSection() {
  const [openVariant, setOpenVariant] = useState<ExitsConfirmVariant | null>(null);
  const sample = SAMPLES.find((s) => s.variant === openVariant);

  return (
    <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-4">
      <p className="text-sm text-muted-foreground">
        Production <code className="text-xs">ExitsConfirmDialog</code> — horizontal equal-width footer at all
        standard mobile widths (stack only below 280px).
      </p>
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((s) => (
          <Button
            key={s.variant}
            size="sm"
            variant="outline"
            data-testid={`studio-confirm-dialog-trigger-${s.variant}`}
            onClick={() => setOpenVariant(s.variant)}
          >
            {s.label}
          </Button>
        ))}
      </div>
      {sample ? (
        <ExitsConfirmDialog
          open={openVariant === sample.variant}
          onOpenChange={(open) => {
            if (!open) setOpenVariant(null);
          }}
          variant={sample.variant}
          icon={sample.icon}
          title={sample.title}
          description={sample.description}
          confirmLabel={sample.confirmLabel}
          supporting={sample.supporting}
          onConfirm={() => setOpenVariant(null)}
          data-testid="studio-confirm-dialog-live"
        />
      ) : null}
    </div>
  );
}