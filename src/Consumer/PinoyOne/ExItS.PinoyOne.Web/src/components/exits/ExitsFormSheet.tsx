import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { BottomSheet, type BottomSheetPresentation } from "@/components/exits/SheetDialog";
import { ExitsSheetCloseButton } from "@/components/exits/ExitsSheetCloseButton";
import { FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN } from "@/design-system/locks/form-sheet-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-floating-sheet.css";

export type ExitsFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Optional leading mark (e.g. ExitsCardTitleIcon) beside the title. */
  titleLeading?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  testId?: string;
  panelId?: string;
  className?: string;
  bodyClassName?: string;
  presentation?: BottomSheetPresentation;
  /** When set, wraps body+footer in a form. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  formTestId?: string;
  dismissible?: boolean;
};

/**
 * Shared floating Form Sheet — content-driven height · body scrolls at max · equal-width footer.
 * Desktop uses centered dialog presentation from BottomSheet.
 */
export function ExitsFormSheet({
  open,
  onOpenChange,
  title,
  titleLeading,
  children,
  footer,
  closeLabel = "Close",
  testId = "exits-form-sheet",
  panelId = "exits-form-sheet",
  className,
  bodyClassName,
  presentation = "sheet-mobile-dialog-desktop",
  onSubmit,
  formTestId,
  dismissible = true,
}: ExitsFormSheetProps) {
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

  const body = (
    <>
      <div
        ref={bodyRef}
        className={cn("exits-floating-sheet__body", bodyClassName)}
        data-testid={`${testId}-body`}
      >
        {children}
      </div>
      {footer ? (
        <div className="exits-floating-sheet__footer" data-testid={`${testId}-footer`}>
          {footer}
        </div>
      ) : null}
    </>
  );

  return (
    <BottomSheet
      open={open}
      onClose={close}
      ariaLabel={title}
      panelId={panelId}
      testId={testId}
      closeLabel={closeLabel}
      presentation={presentation}
      panelClassName={cn("exits-floating-sheet__panel", className)}
      backdropClassName="exits-floating-sheet__backdrop bg-black/30"
      bodyClassName="!p-0 !overflow-hidden flex min-h-0 flex-col"
      header={
        <div className="exits-floating-sheet__header" data-testid={`${testId}-header`}>
          <div className="exits-floating-sheet__title-row">
            {titleLeading ? (
              <span className="exits-floating-sheet__title-leading" aria-hidden>
                {titleLeading}
              </span>
            ) : null}
            <h2 className="exits-floating-sheet__title">{title}</h2>
          </div>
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
      {onSubmit ? (
        <form
          noValidate
          className="flex min-h-0 min-w-0 flex-col"
          data-testid={formTestId}
          onSubmit={onSubmit}
        >
          {body}
        </form>
      ) : (
        <div className="flex min-h-0 min-w-0 flex-col" data-testid={formTestId}>
          {body}
        </div>
      )}
    </BottomSheet>
  );
}
