import { useEffect, useRef, type ReactNode } from "react";
import { BottomSheet, type BottomSheetPresentation } from "@/components/exits/SheetDialog";
import { ExitsSheetCloseButton } from "@/components/exits/ExitsSheetCloseButton";
import { FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN } from "@/features/ui-standards/form-sheet-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-floating-sheet.css";

export type ExitsSearchSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  closeLabel?: string;
  testId?: string;
  panelId?: string;
  className?: string;
  bodyClassName?: string;
  presentation?: BottomSheetPresentation;
  dismissible?: boolean;
  wide?: boolean;
};

/**
 * Shared floating Search Sheet — content-driven height · body scrolls at max.
 * Desktop uses centered dialog presentation from BottomSheet.
 */
export function ExitsSearchSheet({
  open,
  onOpenChange,
  title,
  children,
  closeLabel = "Close",
  testId = "exits-search-sheet",
  panelId = "exits-search-sheet",
  className,
  bodyClassName,
  presentation = "sheet-mobile-dialog-desktop",
  dismissible = true,
  wide = false,
}: ExitsSearchSheetProps) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function close() {
    if (!dismissible) {
      return;
    }
    onOpenChange(false);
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
      panelClassName={cn(
        "exits-floating-sheet__panel",
        wide && "exits-floating-sheet__panel--wide",
        className,
      )}
      backdropClassName="exits-floating-sheet__backdrop bg-black/30"
      bodyClassName="!p-0 !overflow-hidden flex min-h-0 flex-1 flex-col"
      header={
        <div className="exits-floating-sheet__header" data-testid={`${testId}-header`}>
          <h2 className="exits-floating-sheet__title">{title}</h2>
          <ExitsSheetCloseButton
            className="exits-floating-sheet__close"
            label={closeLabel}
            testId={`${testId}-close`}
            disabled={!dismissible}
            onClick={close}
          />
        </div>
      }
    >
      <div
        ref={bodyRef}
        className={cn("exits-floating-sheet__body", bodyClassName)}
        data-testid={`${testId}-body`}
      >
        {children}
      </div>
    </BottomSheet>
  );
}
