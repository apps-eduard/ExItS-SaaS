import { ArrowRight } from "lucide-react";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { cn } from "@/lib/cn";
import {
  AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND,
} from "@/features/ui-standards/amount-transition-panel-global-default";
import "@/components/exits/exits-amount-transition-panel.css";

export type ExitsAmountTransitionPanelTone = "primary" | "success" | "info" | "neutral";

export type ExitsAmountTransitionPanelProps = {
  fromLabel: string;
  toLabel: string;
  /** Actual settlement / balance amount — never a placeholder. */
  fromAmount: number;
  /** Resulting balance after the operation. */
  toAmount: number;
  tone?: ExitsAmountTransitionPanelTone;
  className?: string;
  testId?: string;
  fromTestId?: string;
  toTestId?: string;
};

/**
 * Compact financial amount → amount panel (Soft-tint · 12px radius).
 * Locked: `ext amount-transition-panel soft-tint compact global-default`
 */
export function ExitsAmountTransitionPanel({
  fromLabel,
  toLabel,
  fromAmount,
  toAmount,
  tone = "primary",
  className,
  testId = "exits-amount-transition-panel",
  fromTestId,
  toTestId,
}: ExitsAmountTransitionPanelProps) {
  return (
    <div
      className={cn("exits-amount-transition", className)}
      data-tone={tone}
      data-testid={testId}
      data-command={AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND}
    >
      <span className="exits-amount-transition__item">
        <span className="exits-amount-transition__label">{fromLabel}</span>
        <MoneyDisplay
          amount={fromAmount}
          className="exits-amount-transition__amount"
          testId={fromTestId}
        />
      </span>
      <span className="exits-amount-transition__arrow" aria-hidden>
        <ArrowRight className="size-4" strokeWidth={2.25} />
      </span>
      <span className="exits-amount-transition__item exits-amount-transition__item--end">
        <span className="exits-amount-transition__label">{toLabel}</span>
        <MoneyDisplay
          amount={toAmount}
          className="exits-amount-transition__amount"
          testId={toTestId}
        />
      </span>
    </div>
  );
}
