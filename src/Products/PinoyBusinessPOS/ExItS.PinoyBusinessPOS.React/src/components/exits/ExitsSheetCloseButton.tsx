import { X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-sheet-header.css";

export type ExitsSheetCloseButtonProps = {
  onClick: () => void;
  label?: string;
  testId?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * Shared sheet header Close — 32×32 soft neutral circle · 16px X · 44px touch.
 * Used by Form Sheet, Search Sheet, and Action Sheet.
 */
export function ExitsSheetCloseButton({
  onClick,
  label = "Close",
  testId,
  className,
  disabled = false,
}: ExitsSheetCloseButtonProps) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      tone="neutral"
      shape="pill"
      className={cn("exits-sheet-close", className)}
      aria-label={label}
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
    >
      <X className="size-4" aria-hidden strokeWidth={2.25} />
    </Button>
  );
}
