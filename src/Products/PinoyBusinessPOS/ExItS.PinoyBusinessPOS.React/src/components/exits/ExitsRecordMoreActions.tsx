"use client";

import { Fragment, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ExitsActionSheet,
  type ExitsActionSheetAction,
  type ExitsActionSheetTone,
} from "@/components/exits/ExitsActionSheet";
import { ExitsMoreButton } from "@/components/exits/ExitsMoreButton";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { useMediaMin } from "@/hooks/useMediaQuery";
import {
  MORE_ACTIONS_DESKTOP_MIN_PX,
  MORE_BUTTON_TOOLTIP,
} from "@/features/ui-standards/more-button-global-default";
import { cn } from "@/lib/cn";

export type ExitsRecordMoreAction = {
  id: string;
  title: string;
  description?: string;
  Icon: LucideIcon;
  /** Action Sheet icon tile tone. */
  tone: ExitsActionSheetTone;
  onSelect: () => void;
  disabled?: boolean;
  /** Dropdown destructive styling. */
  destructive?: boolean;
  /** Insert a separator before this item in the desktop menu. */
  separatorBefore?: boolean;
  testId?: string;
};

export type ExitsRecordMoreActionsProps = {
  /** Action Sheet title (e.g. "Store options"). */
  title: string;
  /** Optional subtitle under the sheet title (store context). */
  subtitle?: string;
  actions: ReadonlyArray<ExitsRecordMoreAction>;
  /** Trigger accessible name + tooltip. */
  moreLabel?: string;
  closeLabel?: string;
  className?: string;
  "data-testid"?: string;
  /** Force presentation (Studio demos). */
  forcePresentation?: "sheet" | "menu";
};

/**
 * Responsive record More actions — one action list for both presentations.
 * Mobile / narrow: ExitsActionSheet. Desktop (≥768): Dropdown Menu.
 */
export function ExitsRecordMoreActions({
  title,
  subtitle,
  actions,
  moreLabel = MORE_BUTTON_TOOLTIP,
  closeLabel = "Close",
  className,
  "data-testid": testId = "exits-record-more",
  forcePresentation,
}: ExitsRecordMoreActionsProps) {
  const isDesktop = useMediaMin(MORE_ACTIONS_DESKTOP_MIN_PX);
  const useMenu =
    forcePresentation === "menu" ||
    (forcePresentation !== "sheet" && isDesktop);
  const [open, setOpen] = useState(false);

  const sheetActions = useMemo<ReadonlyArray<ExitsActionSheetAction>>(
    () =>
      actions.map((action) => ({
        id: action.id,
        title: action.title,
        description: action.description,
        Icon: action.Icon,
        tone: action.destructive ? "danger" : action.tone,
        disabled: action.disabled,
        testId: action.testId,
        onSelect: action.onSelect,
      })),
    [actions],
  );

  return (
    <div className={cn("exits-record-more", className)} data-testid={testId}>
      {useMenu ? (
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <ExitsTooltip content={moreLabel} placement="top" disabled={open}>
            <DropdownMenuTrigger asChild>
              <ExitsMoreButton
                label={moreLabel}
                data-testid={`${testId}-trigger`}
                aria-expanded={open}
              />
            </DropdownMenuTrigger>
          </ExitsTooltip>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            data-testid={`${testId}-menu`}
          >
            {actions.map((action) => {
              const { Icon } = action;
              return (
                <Fragment key={action.id}>
                  {action.separatorBefore ? <DropdownMenuSeparator /> : null}
                  <DropdownMenuItem
                    variant={action.destructive ? "destructive" : "default"}
                    disabled={action.disabled}
                    data-testid={action.testId}
                    onSelect={() => {
                      if (!action.disabled) action.onSelect();
                    }}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    {action.title}
                  </DropdownMenuItem>
                </Fragment>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          <ExitsTooltip content={moreLabel} placement="top" disabled={open}>
            <ExitsMoreButton
              label={moreLabel}
              data-testid={`${testId}-trigger`}
              aria-expanded={open}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
            />
          </ExitsTooltip>
          <ExitsActionSheet
            open={open}
            onOpenChange={setOpen}
            title={title}
            subtitle={subtitle}
            closeLabel={closeLabel}
            actions={sheetActions}
            presentation="sheet"
            testId={`${testId}-sheet`}
            panelId={`${testId}-sheet-panel`}
          />
        </>
      )}
    </div>
  );
}
