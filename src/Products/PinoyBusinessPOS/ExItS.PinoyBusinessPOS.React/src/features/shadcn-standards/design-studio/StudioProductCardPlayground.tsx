import { useMemo, useState } from "react";
import {
  ExitsProductCard,
  productGridGapStyle,
} from "@/components/exits/ExitsProductCard";
import { Button } from "@/components/shadcn/button";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import {
  PRODUCT_CARD_DEFAULT_METRICS,
  PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS,
  PRODUCT_CARD_ELEVATIONS,
  PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND,
  PRODUCT_CARD_METRIC_RANGES,
  PRODUCT_CARD_PREVIEW_COLUMNS,
  type ProductCardElevation,
  type ProductCardMetrics,
  type ProductCardPreviewColumns,
} from "@/features/ui-standards/product-card-global-default";

const SAMPLE_PRODUCTS = [
  {
    name: "Jasmine Rice 5kg",
    price: 289,
    unitLabel: "bag",
    unitMuted: true,
    stockLabel: "24 in stock",
    stockTone: "ok" as const,
  },
  {
    name: "Fresh Tilapia",
    price: 180,
    unitLabel: "Enter weight",
    unitMuted: false,
    stockLabel: "Low stock",
    stockTone: "low" as const,
  },
  {
    name: "Soy Sauce 1L",
    price: 65.5,
    unitLabel: "bottle",
    unitMuted: true,
    stockLabel: "Stock not tracked",
    stockTone: "untracked" as const,
  },
  {
    name: "Cooking Oil 2L",
    price: 198,
    unitLabel: "bottle",
    unitMuted: true,
    stockLabel: "12 in stock",
    stockTone: "ok" as const,
    quantity: 2,
  },
] as const;

function SliderRow({
  label,
  value,
  min,
  max,
  testId,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  testId: string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums text-foreground">{value}px</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--exs-primary)]"
        data-testid={testId}
      />
    </label>
  );
}

function SelectRow<T extends string | number>({
  label,
  value,
  options,
  testId,
  onChange,
  format = String,
}: {
  label: string;
  value: T;
  options: readonly T[];
  testId: string;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <select
        className="h-9 rounded-md border border-border bg-background px-2 text-sm"
        value={String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          const matched = options.find((o) => String(o) === raw);
          if (matched !== undefined) onChange(matched);
        }}
        data-testid={testId}
      >
        {options.map((o) => (
          <option key={String(o)} value={String(o)}>
            {format(o)}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Design Studio — Compact Product Card playground.
 * Live shared `ExitsProductCard` only. Overrides stay local — never write Preferences.
 */
export function StudioProductCardPlayground() {
  const [metrics, setMetrics] = useState<ProductCardMetrics>(PRODUCT_CARD_DEFAULT_METRICS);
  const [columns, setColumns] = useState<ProductCardPreviewColumns>(
    PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS,
  );
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const patch = <K extends keyof ProductCardMetrics>(key: K, value: ProductCardMetrics[K]) => {
    setMetrics((prev) => ({ ...prev, [key]: value }));
  };

  const resetDefaults = () => {
    setMetrics(PRODUCT_CARD_DEFAULT_METRICS);
    setColumns(PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS);
  };

  const configSnippet = useMemo(
    () => `<ExitsProductCard
  name="Jasmine Rice 5kg"
  price={289}
  unitLabel="bag"
  unitMuted
  stockLabel="24 in stock"
  metrics={{
    imagePx: ${metrics.imagePx},
    imageRadiusPx: ${metrics.imageRadiusPx},
    nameSizePx: ${metrics.nameSizePx},
    nameWeight: ${metrics.nameWeight},
    priceSizePx: ${metrics.priceSizePx},
    priceWeight: ${metrics.priceWeight},
    supportSizePx: ${metrics.supportSizePx},
    paddingPx: ${metrics.paddingPx},
    radiusPx: ${metrics.radiusPx},
    gridGapPx: ${metrics.gridGapPx},
    elevation: "${metrics.elevation}",
  }}
  onSelect={() => {/* open product selection */}}
/>`,
    [metrics],
  );

  const onCopy = async () => {
    const ok = await copyUiSnippet(configSnippet);
    setCopyState(ok ? "ok" : "fail");
    window.setTimeout(() => setCopyState("idle"), 1600);
  };

  return (
    <div className="space-y-6" data-testid="studio-product-card-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Product Card playground · Fixed Soft · <code>{PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND}</code>.
        Controls preview only — production Merchant Shop keeps locked defaults.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={resetDefaults}
          data-testid="studio-product-card-reset"
        >
          Reset to Global Defaults
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="primary"
          onClick={() => void onCopy()}
          data-testid="studio-product-card-copy"
        >
          {copyState === "ok"
            ? "Copied"
            : copyState === "fail"
              ? "Copy failed"
              : "Copy Configuration"}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
        <div
          className="space-y-3 rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-3"
          data-testid="studio-product-card-controls"
        >
          <p className="m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Controls
          </p>

          <div className="grid grid-cols-2 gap-3">
            <SliderRow
              label="Image size"
              value={metrics.imagePx}
              min={PRODUCT_CARD_METRIC_RANGES.imagePx.min}
              max={PRODUCT_CARD_METRIC_RANGES.imagePx.max}
              testId="studio-product-card-image"
              onChange={(n) => patch("imagePx", n)}
            />
            <SliderRow
              label="Image radius"
              value={metrics.imageRadiusPx}
              min={PRODUCT_CARD_METRIC_RANGES.imageRadiusPx.min}
              max={PRODUCT_CARD_METRIC_RANGES.imageRadiusPx.max}
              testId="studio-product-card-image-radius"
              onChange={(n) => patch("imageRadiusPx", n)}
            />
            <SliderRow
              label="Card padding"
              value={metrics.paddingPx}
              min={PRODUCT_CARD_METRIC_RANGES.paddingPx.min}
              max={PRODUCT_CARD_METRIC_RANGES.paddingPx.max}
              testId="studio-product-card-padding"
              onChange={(n) => patch("paddingPx", n)}
            />
            <SliderRow
              label="Card radius"
              value={metrics.radiusPx}
              min={PRODUCT_CARD_METRIC_RANGES.radiusPx.min}
              max={PRODUCT_CARD_METRIC_RANGES.radiusPx.max}
              testId="studio-product-card-radius"
              onChange={(n) => patch("radiusPx", n)}
            />
            <SliderRow
              label="Name size"
              value={metrics.nameSizePx}
              min={PRODUCT_CARD_METRIC_RANGES.nameSizePx.min}
              max={PRODUCT_CARD_METRIC_RANGES.nameSizePx.max}
              testId="studio-product-card-name-size"
              onChange={(n) => patch("nameSizePx", n)}
            />
            <SliderRow
              label="Price size"
              value={metrics.priceSizePx}
              min={PRODUCT_CARD_METRIC_RANGES.priceSizePx.min}
              max={PRODUCT_CARD_METRIC_RANGES.priceSizePx.max}
              testId="studio-product-card-price-size"
              onChange={(n) => patch("priceSizePx", n)}
            />
            <SliderRow
              label="Support size"
              value={metrics.supportSizePx}
              min={PRODUCT_CARD_METRIC_RANGES.supportSizePx.min}
              max={PRODUCT_CARD_METRIC_RANGES.supportSizePx.max}
              testId="studio-product-card-support-size"
              onChange={(n) => patch("supportSizePx", n)}
            />
            <SliderRow
              label="Grid gap"
              value={metrics.gridGapPx}
              min={PRODUCT_CARD_METRIC_RANGES.gridGapPx.min}
              max={PRODUCT_CARD_METRIC_RANGES.gridGapPx.max}
              testId="studio-product-card-gap"
              onChange={(n) => patch("gridGapPx", n)}
            />
            <SelectRow
              label="Elevation"
              value={metrics.elevation}
              options={PRODUCT_CARD_ELEVATIONS}
              testId="studio-product-card-elevation"
              onChange={(v) => patch("elevation", v as ProductCardElevation)}
            />
            <SelectRow
              label="Preview columns"
              value={columns}
              options={PRODUCT_CARD_PREVIEW_COLUMNS}
              testId="studio-product-card-columns"
              onChange={setColumns}
            />
          </div>
        </div>

        <div
          className="rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-3"
          data-testid="studio-product-card-preview"
        >
          <p className="mb-3 m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Live preview · shared ExitsProductCard
          </p>
          <div
            className="exits-product-grid"
            style={{
              ...productGridGapStyle(metrics.gridGapPx),
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {SAMPLE_PRODUCTS.map((product) => (
              <ExitsProductCard
                key={product.name}
                name={product.name}
                price={product.price}
                unitLabel={product.unitLabel}
                unitMuted={product.unitMuted}
                stockLabel={product.stockLabel}
                stockTone={product.stockTone}
                unavailable={
                  "unavailable" in product ? Boolean(product.unavailable) : false
                }
                quantity={
                  "quantity" in product && typeof product.quantity === "number"
                    ? product.quantity
                    : 0
                }
                metrics={metrics}
                onSelect={() => undefined}
                testId={`studio-product-card-${product.name}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
