"use client";

import { useMemo, useState } from "react";
import { Ban, Receipt, Unlink } from "lucide-react";
import { ExitsMoreButton } from "@/components/exits/ExitsMoreButton";
import {
  ExitsRecordMoreActions,
  type ExitsRecordMoreAction,
} from "@/components/exits/ExitsRecordMoreActions";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { useExitsToast } from "@/components/exits/ToastProvider";
import {
  MORE_BUTTON_GLOBAL_DEFAULT_COMMAND,
  MORE_BUTTON_TOOLTIP,
} from "@/features/ui-standards/more-button-global-default";

/**
 * Design Studio — More Soft Primary trigger + responsive record actions.
 */
export function StudioMoreActionsSection() {
  const toast = useExitsToast();
  const [last, setLast] = useState<string | null>(null);

  const actions = useMemo<ReadonlyArray<ExitsRecordMoreAction>>(
    () => [
      {
        id: "purchases",
        title: "Purchases & activity",
        description: "Review orders and account activity for this store.",
        Icon: Receipt,
        tone: "teal",
        onSelect: () => {
          setLast("purchases");
          toast.success("Purchases & activity");
        },
        testId: "studio-more-action-purchases",
      },
      {
        id: "disconnect",
        title: "Disconnect",
        description: "Remove this store from your list. You can reconnect later.",
        Icon: Unlink,
        tone: "neutral",
        separatorBefore: true,
        onSelect: () => {
          setLast("disconnect");
          toast.success("Disconnect selected");
        },
        testId: "studio-more-action-disconnect",
      },
      {
        id: "block",
        title: "Disconnect and block",
        description: "Disconnect and block future invitations from this store.",
        Icon: Ban,
        tone: "danger",
        destructive: true,
        onSelect: () => {
          setLast("block");
          toast.error("Disconnect and block selected");
        },
        testId: "studio-more-action-block",
      },
    ],
    [toast],
  );

  return (
    <section
      className="space-y-6"
      data-testid="studio-more-actions-section"
    >
      <div className="space-y-1">
        <h3 className="m-0 text-sm font-semibold">More button · Soft Primary Pill</h3>
        <p className="m-0 text-xs text-muted-foreground">
          <code>{MORE_BUTTON_GLOBAL_DEFAULT_COMMAND}</code> · 32×32 Soft Primary circle ·
          18px ellipsis · Press · 44px touch · tooltip “{MORE_BUTTON_TOOLTIP}”.
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-4"
        data-testid="studio-more-button-sample"
      >
        <ExitsTooltip content={MORE_BUTTON_TOOLTIP}>
          <ExitsMoreButton data-testid="studio-more-button" />
        </ExitsTooltip>
        <span className="text-xs text-muted-foreground">
          Shape stays Pill regardless of Preferences Soft / Standard.
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="m-0 text-sm font-semibold">Responsive record actions</h3>
        <p className="m-0 text-xs text-muted-foreground">
          One action list · mobile Action Sheet · desktop Dropdown · dynamic primary Soft
          trigger. Resize the viewport or use the forced samples below.
        </p>
      </div>

      <div
        className="flex flex-wrap items-start gap-8"
        data-testid="studio-more-responsive-samples"
      >
        <div className="space-y-2">
          <p className="m-0 text-xs font-medium text-muted-foreground">Auto (viewport)</p>
          <ExitsRecordMoreActions
            title="Store options"
            subtitle="Alpha Market"
            actions={actions}
            data-testid="studio-record-more-auto"
          />
        </div>
        <div className="space-y-2">
          <p className="m-0 text-xs font-medium text-muted-foreground">Forced sheet</p>
          <ExitsRecordMoreActions
            title="Store options"
            subtitle="Alpha Market"
            actions={actions}
            forcePresentation="sheet"
            data-testid="studio-record-more-sheet"
          />
        </div>
        <div className="space-y-2">
          <p className="m-0 text-xs font-medium text-muted-foreground">Forced menu</p>
          <ExitsRecordMoreActions
            title="Store options"
            subtitle="Alpha Market"
            actions={actions}
            forcePresentation="menu"
            data-testid="studio-record-more-menu"
          />
        </div>
      </div>

      {last ? (
        <p className="m-0 text-xs text-muted-foreground" data-testid="studio-more-last-action">
          Last action: {last}
        </p>
      ) : null}
    </section>
  );
}
