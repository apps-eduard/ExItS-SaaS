import { useState } from "react";
import { ExitsFloatingCartBar } from "@/components/exits/ExitsFloatingCartBar";
import { ExitsProductCard } from "@/components/exits/ExitsProductCard";
import { Label } from "@/components/shadcn/label";
import {
  FLOATING_CART_BAR_GLOBAL_DEFAULT_COMMAND,
} from "@/features/ui-standards/floating-cart-bar-global-default";
import { PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND } from "@/features/ui-standards/product-card-global-default";

/**
 * Design Studio — Floating Cart Bar + selected Product Card badge samples.
 * Controlled minimize only — never writes production Preferences.
 */
export function StudioFloatingCartBarPlayground() {
  const [minimized, setMinimized] = useState(false);
  const [qty, setQty] = useState(2);

  return (
    <div className="space-y-6" data-testid="studio-floating-cart-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Floating Cart Bar · <code>{FLOATING_CART_BAR_GLOBAL_DEFAULT_COMMAND}</code> ·
        scroll minimize reuses Bottom Nav dock detection. Product selected state ·{" "}
        <code>{PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND}</code>.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Bar state</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={minimized ? "shrunk" : "expanded"}
            onChange={(e) => setMinimized(e.target.value === "shrunk")}
            data-testid="studio-floating-cart-state"
          >
            <option value="expanded">Expanded (64px Soft)</option>
            <option value="shrunk">Shrunk (44px Pill)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Sample quantity</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={String(qty)}
            onChange={(e) => setQty(Number(e.target.value))}
            data-testid="studio-floating-cart-qty"
          >
            <option value="0">0 (hidden bar / no badge)</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="12">12 (pill badge)</option>
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Live Floating Cart Bar (inline)
        </Label>
        <div
          className="relative min-h-[5.5rem] overflow-visible rounded-[var(--exs-radius-card,1rem)] border border-border/60 bg-muted/20 p-3"
          data-testid="studio-floating-cart-stage"
        >
          {qty > 0 ? (
            <ExitsFloatingCartBar
              inline
              minimized={minimized}
              itemCount={qty}
              total={qty * 55}
              itemLabel={`${qty} ${qty === 1 ? "item" : "items"}`}
              actionLabel="View Cart"
              onOpen={() => undefined}
              testId="studio-floating-cart"
            />
          ) : (
            <p className="m-0 text-xs text-muted-foreground">
              Cart empty — bar hidden
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Selected Product Card · CountBadge overlay
        </Label>
        <div className="max-w-xs overflow-visible p-2">
          <ExitsProductCard
            name="Jasmine Rice 5kg"
            price={289}
            unitLabel="bag"
            unitMuted
            stockLabel="24 in stock"
            quantity={qty}
            quantityLabel={qty > 0 ? String(qty) : null}
            onSelect={() => setQty((n) => (n === 0 ? 1 : n))}
            testId="studio-product-card-selected"
          />
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          Primary Soft surface · Primary border · top-end −4px · 20px / 11px badge
        </p>
      </div>
    </div>
  );
}
