import { Activity, Copy } from "lucide-react";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  resolveBuyerOrderProgress,
  type BuyerOrderProgressModel,
} from "@/features/customer-ordering/buyer-order-progress";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/features/ui-standards/card-title-icon-global-default";
import { Button } from "@/components/shadcn/button";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-order-progress.css";

export type ExitsOrderProgressProps = {
  order: {
    status: string;
    fulfillmentStatus: string;
    fulfillmentType: string;
  };
  title?: string;
  /** Optional order number shown under the title, aligned with title text. */
  orderNumber?: string | null;
  /** Copy handler for the order number control. */
  onCopyOrderNumber?: () => void;
  /** Optional customer guidance under the track. */
  guidance?: string | null;
  className?: string;
  "data-testid"?: string;
  /** Studio / tests — inject a precomputed model. */
  model?: BuyerOrderProgressModel;
};

/**
 * Reusable buyer Order Progress tracker — server-confirmed lifecycle only.
 */
export function ExitsOrderProgress({
  order,
  title,
  orderNumber,
  onCopyOrderNumber,
  guidance,
  className,
  "data-testid": testId = "exits-order-progress",
  model: modelProp,
}: ExitsOrderProgressProps) {
  const { t } = useI18n();
  const model = modelProp ?? resolveBuyerOrderProgress(order);
  const heading = title ?? t("orders.orderStatus");
  const showOrderNumber = Boolean(orderNumber?.trim());

  return (
    <div
      className={cn("exits-order-progress", className)}
      data-testid={testId}
      data-terminal={model.terminal}
    >
      <div className="exits-order-progress__header">
        <ExitsCardTitleIcon
          icon={Activity}
          tone={CARD_TITLE_ICON_SECTION_TONE.orderStatus}
          data-testid={`${testId}-icon`}
        />
        <div className="exits-order-progress__heading-stack">
          <h2 className="exits-order-progress__heading">{heading}</h2>
          {showOrderNumber ? (
            <div
              className="exits-order-progress__order-number"
              data-testid={`${testId}-order-number`}
            >
              <span className="exits-order-progress__order-number-value">
                #{orderNumber!.trim()}
              </span>
              {onCopyOrderNumber ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  shape="pill"
                  className="exits-order-progress__copy"
                  aria-label={t("orders.copyOrderNumber")}
                  data-testid="copy-order-number"
                  onClick={onCopyOrderNumber}
                >
                  <Copy className="size-3.5" strokeWidth={2.25} aria-hidden />
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {model.terminal === "cancelled" ? (
        <p className="exits-order-progress__terminal" data-testid={`${testId}-terminal`}>
          {t("orders.statusCancelled")}
        </p>
      ) : null}
      {model.terminal === "rejected" ? (
        <p className="exits-order-progress__terminal" data-testid={`${testId}-terminal`}>
          {t("orders.statusRejected")}
        </p>
      ) : null}

      {model.terminal === "none" ? (
        <ol className="exits-order-progress__track" data-testid={`${testId}-track`}>
          {model.steps.map((step, index) => {
            const state =
              index < model.activeIndex
                ? "complete"
                : index === model.activeIndex
                  ? "current"
                  : "upcoming";
            return (
              <li
                key={step.id}
                className="exits-order-progress__step"
                data-state={state}
                data-step={step.id}
              >
                <div className="exits-order-progress__rail" aria-hidden>
                  <span className="exits-order-progress__dot" />
                  <span className="exits-order-progress__line" />
                </div>
                <span className="exits-order-progress__label">
                  {t(step.labelKey as MessageKey)}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}

      {guidance ? (
        <p className="exits-order-progress__guidance" data-testid={`${testId}-guidance`}>
          {guidance}
        </p>
      ) : null}
    </div>
  );
}
