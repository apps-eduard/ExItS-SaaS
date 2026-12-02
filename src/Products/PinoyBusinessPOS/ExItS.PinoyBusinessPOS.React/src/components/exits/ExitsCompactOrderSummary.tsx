import type { ReactNode } from "react";
import { ClipboardList } from "lucide-react";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/features/ui-standards/card-title-icon-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-compact-order-summary.css";

export type ExitsCompactOrderSummaryLine = {
  id: string;
  quantity: number | string;
  name: string;
  /** Unit label shown muted in parentheses (e.g. kg, pc). */
  unit?: string | null;
  /** Line total — authoritative monetary value. */
  amount: number;
  /** Optional secondary note under the name (adjustments, cancelled). */
  meta?: ReactNode;
  cancelled?: boolean;
};

export type ExitsCompactOrderSummaryFinanceRow = {
  id: string;
  label: string;
  amount: number;
  /** Optional override test id suffix. */
  testId?: string;
};

export type ExitsCompactOrderSummaryProps = {
  title: string;
  /** e.g. "3 products" — shown beside the title. */
  productCountLabel?: string | null;
  lines: ReadonlyArray<ExitsCompactOrderSummaryLine>;
  subtotalLabel: string;
  subtotal: number;
  deliveryFeeLabel?: string;
  /** Omit or null when not applicable (pickup / unknown). */
  deliveryFee?: number | null;
  /**
   * Authoritative extra finance rows (discount, tax, payment, Utang…).
   * Display-only — do not recalculate totals here.
   */
  extraFinanceRows?: ReadonlyArray<ExitsCompactOrderSummaryFinanceRow>;
  totalLabel: string;
  total: number;
  /**
   * Checkout keeps grand total in the fixed footer — hide inside the card.
   * Order Details shows Total in-card.
   */
  showTotal?: boolean;
  className?: string;
  "data-testid"?: string;
};

function formatQty(quantity: number | string): string {
  if (typeof quantity === "string") return quantity;
  if (Number.isInteger(quantity)) return String(quantity);
  return String(quantity);
}

/**
 * Shared receipt-style order summary — Checkout + Order Details.
 * Command: `ext compact-order-summary receipt global-default`
 */
export function ExitsCompactOrderSummary({
  title,
  productCountLabel,
  lines,
  subtotalLabel,
  subtotal,
  deliveryFeeLabel,
  deliveryFee = null,
  extraFinanceRows,
  totalLabel,
  total,
  showTotal = true,
  className,
  "data-testid": testId = "exits-compact-order-summary",
}: ExitsCompactOrderSummaryProps) {
  const showDelivery =
    deliveryFee != null
    && Number.isFinite(deliveryFee)
    && Boolean(deliveryFeeLabel);
  const extras = extraFinanceRows ?? [];

  return (
    <div
      className={cn("exits-compact-order-summary", className)}
      data-testid={testId}
    >
      <h2 className="exits-compact-order-summary__heading exits-card-title">
        <ExitsCardTitleIcon
          icon={ClipboardList}
          tone={CARD_TITLE_ICON_SECTION_TONE.orderSummary}
          data-testid={`${testId}-icon`}
        />
        <span className="exits-compact-order-summary__heading-text">
          <span>{title}</span>
          {productCountLabel ? (
            <span className="exits-compact-order-summary__count">{productCountLabel}</span>
          ) : null}
        </span>
      </h2>

      <hr className="exits-compact-order-summary__divider" />

      <ul className="exits-compact-order-summary__lines" data-testid={`${testId}-lines`}>
        {lines.map((line) => (
          <li
            key={line.id}
            className="exits-compact-order-summary__line"
            data-cancelled={line.cancelled ? "true" : undefined}
          >
            <span className="exits-compact-order-summary__qty">
              {formatQty(line.quantity)}
            </span>
            <div className="exits-compact-order-summary__product">
              <span>
                {line.name}
                {line.unit ? (
                  <span className="exits-compact-order-summary__unit">
                    {" "}
                    ({line.unit})
                  </span>
                ) : null}
              </span>
              {line.meta ? (
                <span className="exits-compact-order-summary__meta">{line.meta}</span>
              ) : null}
            </div>
            <MoneyDisplay
              amount={line.amount}
              className="exits-compact-order-summary__amount"
              variant="list"
            />
          </li>
        ))}
      </ul>

      <hr className="exits-compact-order-summary__divider" />

      <div className="exits-compact-order-summary__finance" data-testid={`${testId}-finance`}>
        <div className="exits-compact-order-summary__finance-row">
          <span>{subtotalLabel}</span>
          <MoneyDisplay amount={subtotal} />
        </div>
        {showDelivery ? (
          <div
            className="exits-compact-order-summary__finance-row"
            data-testid={`${testId}-delivery-fee`}
          >
            <span>{deliveryFeeLabel}</span>
            <MoneyDisplay amount={deliveryFee as number} />
          </div>
        ) : null}
        {extras.map((row) => (
          <div
            key={row.id}
            className="exits-compact-order-summary__finance-row"
            data-testid={row.testId ?? `${testId}-finance-${row.id}`}
          >
            <span>{row.label}</span>
            <MoneyDisplay amount={row.amount} />
          </div>
        ))}
      </div>

      {showTotal ? (
        <>
          <hr className="exits-compact-order-summary__divider" />
          <div
            className="exits-compact-order-summary__total"
            data-testid={`${testId}-total`}
          >
            <span className="exits-compact-order-summary__total-label">{totalLabel}</span>
            <span className="exits-compact-order-summary__total-amount">
              <MoneyDisplay amount={total} />
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
