import type { LucideIcon } from "lucide-react";
import { Store } from "lucide-react";
import { cn } from "@/lib/utils";
import "@/features/customer-ordering/merchant-shop-store-summary.css";

export type MerchantShopStoreSummaryProps = {
  storeName: string;
  branchName?: string | null;
  itemCountLabel?: string | null;
  icon?: LucideIcon;
  className?: string;
  "data-testid"?: string;
  countTestId?: string;
};

/**
 * Shared Personal shop store identity row for Top Bar extension
 * (Checkout · Cart · Catalog hosts). Silk Ribbon chrome stays on PersonalTopBar.
 */
export function MerchantShopStoreSummary({
  storeName,
  branchName,
  itemCountLabel,
  icon: Icon = Store,
  className,
  "data-testid": testId = "merchant-shop-store-summary",
  countTestId,
}: MerchantShopStoreSummaryProps) {
  return (
    <div
      className={cn("merchant-shop-store-summary", className)}
      data-testid={testId}
    >
      <span className="merchant-shop-store-summary__icon" aria-hidden>
        <Icon />
      </span>
      <div className="merchant-shop-store-summary__copy">
        <p className="merchant-shop-store-summary__name">{storeName}</p>
        {branchName ? (
          <p className="merchant-shop-store-summary__branch">{branchName}</p>
        ) : null}
      </div>
      {itemCountLabel ? (
        <p
          className="merchant-shop-store-summary__count"
          data-testid={countTestId ?? `${testId}-count`}
        >
          {itemCountLabel}
        </p>
      ) : null}
    </div>
  );
}
