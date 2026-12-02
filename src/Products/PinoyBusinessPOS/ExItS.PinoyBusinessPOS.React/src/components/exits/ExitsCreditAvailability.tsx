import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import {
  CREDIT_AVAILABILITY_PROGRESS_MS,
  projectCreditAvailability,
} from "@/features/ui-standards/credit-availability-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-credit-availability.css";

export type ExitsCreditAvailabilityProps = {
  creditLimit?: number | null;
  availableCredit?: number | null;
  outstandingBalance?: number | null;
  pendingOrders?: number | null;
  /** Payable total including delivery fee when applicable. */
  orderTotal?: number | null;
  labels: {
    available: string;
    remainingPercent: string;
    creditLimit: string;
    outstanding: string;
    pending: string;
    orderTotal: string;
    remainingAfterOrder: string;
    insufficientTitle?: string;
    insufficientDetail?: string;
  };
  /** Checkout default: show available hero. Overview pages may hide it. */
  showHero?: boolean;
  /** Checkout default: show projected order total / remaining rows. */
  showProjection?: boolean;
  /** When false, omit outstanding from compact fact rows (shown elsewhere). */
  showOutstandingFact?: boolean;
  /** When true (default), show soft danger Alert if credit is insufficient. */
  showInsufficientNotice?: boolean;
  className?: string;
  "data-testid"?: string;
};

function formatRemainingPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const clamped = Math.min(100, Math.max(0, value));
  if (clamped >= 10 || clamped === 0) {
    return `${Math.round(clamped)}%`;
  }
  return `${clamped.toFixed(1)}%`;
}

/**
 * Shared Utang credit availability visualization.
 * Command: `ext credit-availability projected bar global-default`
 *
 * Projection is informational only — never mutates balances or place rules.
 */
export function ExitsCreditAvailability({
  creditLimit,
  availableCredit,
  outstandingBalance,
  pendingOrders,
  orderTotal,
  labels,
  showHero = true,
  showProjection = true,
  showOutstandingFact = true,
  showInsufficientNotice = true,
  className,
  "data-testid": testId = "exits-credit-availability",
}: ExitsCreditAvailabilityProps) {
  const model = projectCreditAvailability({
    creditLimit,
    availableCredit,
    outstandingBalance,
    pendingOrders,
    orderTotal,
  });

  const fillScale = model.progressPercent / 100;
  const remainingToneClass =
    model.insufficient || model.remainingAfterOrder < 0
      ? "exits-credit-availability__row--danger"
      : "exits-credit-availability__row--emphasis";

  return (
    <div
      className={cn("exits-credit-availability", className)}
      data-testid={testId}
      data-tone={model.tone}
      data-insufficient={model.insufficient ? "true" : undefined}
    >
      <div
        className={cn(
          "exits-credit-availability__hero",
          !showHero && "exits-credit-availability__hero--percent-only",
        )}
      >
        {showHero ? (
          <div className="exits-credit-availability__available">
            <p className="exits-credit-availability__available-label">
              {labels.available}
            </p>
            <MoneyDisplay
              amount={model.availableCredit}
              variant="inline"
              className="exits-credit-availability__available-amount"
              testId={`${testId}-available`}
            />
          </div>
        ) : (
          <p className="exits-credit-availability__available-label">
            {labels.remainingPercent}
          </p>
        )}
        <p
          className="exits-credit-availability__percent"
          data-tone={model.tone}
          data-testid={`${testId}-percent`}
          aria-label={labels.remainingPercent}
        >
          {formatRemainingPercent(model.progressPercent)}
        </p>
      </div>

      <div
        className="exits-credit-availability__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(model.progressPercent)}
        aria-label={labels.remainingPercent}
        data-testid={`${testId}-bar`}
      >
        <div
          className="exits-credit-availability__fill"
          data-tone={model.tone}
          style={{
            transform: `scaleX(${fillScale})`,
            transitionDuration: `${CREDIT_AVAILABILITY_PROGRESS_MS}ms`,
          }}
        />
      </div>

      {showProjection ? (
        <dl className="exits-credit-availability__projection">
          <div className="exits-credit-availability__row">
            <dt>{labels.orderTotal}</dt>
            <dd>
              <MoneyDisplay
                amount={model.orderTotal}
                variant="list"
                testId={`${testId}-order-total`}
              />
            </dd>
          </div>
          <div className={cn("exits-credit-availability__row", remainingToneClass)}>
            <dt>{labels.remainingAfterOrder}</dt>
            <dd>
              <MoneyDisplay
                amount={model.remainingAfterOrder}
                variant="list"
                testId={`${testId}-remaining`}
              />
            </dd>
          </div>
        </dl>
      ) : null}

      <dl className="exits-credit-availability__facts">
        <div className="exits-credit-availability__row">
          <dt>{labels.creditLimit}</dt>
          <dd>
            <MoneyDisplay
              amount={model.creditLimit}
              variant="list"
              testId={`${testId}-limit`}
            />
          </dd>
        </div>
        {showOutstandingFact ? (
          <div className="exits-credit-availability__row">
            <dt>{labels.outstanding}</dt>
            <dd>
              <MoneyDisplay
                amount={model.outstandingBalance}
                variant="list"
                testId={`${testId}-outstanding`}
              />
            </dd>
          </div>
        ) : null}
        <div className="exits-credit-availability__row">
          <dt>{labels.pending}</dt>
          <dd>
            <MoneyDisplay
              amount={model.pendingOrders}
              variant="list"
              testId={`${testId}-pending`}
            />
          </dd>
        </div>
      </dl>

      {showInsufficientNotice && model.insufficient ? (
        <Alert
          tone="danger"
          appearance="soft"
          className="exits-credit-availability__notice"
          data-testid={`${testId}-insufficient`}
        >
          {labels.insufficientTitle ? (
            <AlertTitle>{labels.insufficientTitle}</AlertTitle>
          ) : null}
          <AlertDescription>
            {labels.insufficientDetail
              ?? labels.insufficientTitle
              ?? "Not enough available credit for this order."}
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
