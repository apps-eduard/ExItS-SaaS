import { X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { cn } from "@/lib/utils";

type Props = {
  onClick: () => void;
  testId?: string;
  className?: string;
  label?: string;
};

/**
 * Shared picker Close (X) — Picker Foundation.
 * - 32×32 circular neutral · 16px X · Button Foundation ghost/neutral/pill
 * - Desktop popover/dialog: `exits-picker-close--surface` → 12px inset (CSS tokens)
 * - Mobile sheet: handle-row placement unchanged (8px / 12px)
 * Close / Escape / swipe / backdrop discard unconfirmed draft via onOpenChange.
 */
export function ExitsPickerCloseButton({
  onClick,
  testId,
  className,
  label = "Close",
}: Props) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      tone="neutral"
      shape="pill"
      className={cn("exits-picker-close", className)}
      aria-label={label}
      data-testid={testId}
      onClick={onClick}
    >
      <X className="size-4" aria-hidden />
    </Button>
  );
}
