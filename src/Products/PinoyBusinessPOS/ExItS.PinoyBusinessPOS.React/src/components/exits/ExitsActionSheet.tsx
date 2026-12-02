import { ChevronRight, UserPlus, UserRoundSearch, UsersRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/shadcn/badge";
import { BottomSheet, type BottomSheetPresentation } from "@/components/exits/SheetDialog";
import { ExitsSheetCloseButton } from "@/components/exits/ExitsSheetCloseButton";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-action-sheet.css";

export type ExitsActionSheetTone = "blue" | "teal" | "violet" | "neutral" | "danger";

export type ExitsActionSheetAction = {
  id: string;
  title: string;
  description?: string;
  Icon: LucideIcon;
  tone: ExitsActionSheetTone;
  onSelect: () => void;
  disabled?: boolean;
  badge?: string | number | null;
  testId?: string;
};

export type ExitsActionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Optional context line under the title (e.g. store name). */
  subtitle?: string;
  actions: ReadonlyArray<ExitsActionSheetAction>;
  closeLabel?: string;
  testId?: string;
  panelId?: string;
  className?: string;
  presentation?: BottomSheetPresentation;
};

/**
 * Shared floating action sheet — centered desktop dialog via BottomSheet presentation,
 * compact mobile floating sheet with action rows.
 */
export function ExitsActionSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  actions,
  closeLabel = "Close",
  testId = "exits-action-sheet",
  panelId = "exits-action-sheet",
  className,
  presentation = "sheet-mobile-dialog-desktop",
}: ExitsActionSheetProps) {
  function close() {
    onOpenChange(false);
  }

  function run(action: () => void) {
    onOpenChange(false);
    action();
  }

  return (
    <BottomSheet
      open={open}
      onClose={close}
      ariaLabel={title}
      panelId={panelId}
      testId={testId}
      closeLabel={closeLabel}
      presentation={presentation}
      panelClassName={cn("exits-action-sheet__panel", className)}
      backdropClassName="exits-action-sheet__backdrop bg-black/30"
      bodyClassName="exits-action-sheet__body"
      header={
        <div className="exits-action-sheet__header" data-testid={`${testId}-header`}>
          <div className="exits-action-sheet__heading min-w-0">
            <h2 className="exits-action-sheet__title">{title}</h2>
            {subtitle ? (
              <p className="exits-action-sheet__subtitle m-0 truncate text-[0.75rem] font-medium text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
          <ExitsSheetCloseButton
            className="exits-action-sheet__close"
            label={closeLabel}
            testId={`${testId}-close`}
            onClick={close}
          />
        </div>
      }
    >
      <div className="exits-action-sheet__list" role="list" data-testid={`${testId}-list`}>
        {actions.map((action, index) => {
          const { Icon } = action;
          return (
            <button
              key={action.id}
              type="button"
              role="listitem"
              className="exits-action-sheet__action"
              data-tone={action.tone}
              disabled={action.disabled}
              aria-label={action.title}
              data-testid={action.testId ?? `${testId}-action-${action.id}`}
              onClick={() => {
                if (!action.disabled) {
                  run(action.onSelect);
                }
              }}
            >
              <span className="exits-action-sheet__icon" aria-hidden>
                <Icon className="size-5" strokeWidth={2.1} />
              </span>
              <span className="exits-action-sheet__copy">
                <span className="exits-action-sheet__action-title">{action.title}</span>
                {action.description ? (
                  <span className="exits-action-sheet__action-description">{action.description}</span>
                ) : null}
              </span>
              {action.badge != null ? (
                <Badge variant="outline" size="sm" className="exits-action-sheet__badge">
                  {action.badge}
                </Badge>
              ) : null}
              <span className="exits-action-sheet__chevron" aria-hidden>
                <ChevronRight className="size-[1.125rem]" strokeWidth={2.1} />
              </span>
              {index < actions.length - 1 ? <span className="exits-action-sheet__separator" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}

export const EXITS_ACTION_SHEET_SAMPLE_ACTIONS: ReadonlyArray<ExitsActionSheetAction> = [
  {
    id: "local",
    title: "Add local person",
    description: "Create and manage a personal contact.",
    Icon: UserPlus,
    tone: "blue",
    onSelect: () => {},
  },
  {
    id: "exits",
    title: "Add ExItS person",
    description: "Connect with an existing ExItS user.",
    Icon: UserRoundSearch,
    tone: "teal",
    onSelect: () => {},
  },
  {
    id: "requests",
    title: "Connection requests",
    description: "Manage pending connections.",
    Icon: UsersRound,
    tone: "violet",
    onSelect: () => {},
    badge: 3,
  },
] as const;

