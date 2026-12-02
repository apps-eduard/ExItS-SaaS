import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsQuantityWeightInput } from "@/components/exits/ExitsQuantityWeightInput";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { Button } from "@/components/shadcn/button";
import {
  QUANTITY_WEIGHT_DEFAULT_MODE,
  QUANTITY_WEIGHT_STEPPER_QTY_STEP,
  QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP,
  type QuantityWeightInputMetrics,
  type QuantityWeightInputMode,
} from "@/features/ui-standards/quantity-weight-input-global-default";
import { formatQuantityValue, isValidQuantity } from "@/lib/quantity-rules";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-product-selection-sheet.css";

export type ExitsProductSelectionKind = "weight" | "quantity";

export type ExitsProductSelectionProduct = {
  name: string;
  unitPrice: number;
  unitSuffix: string;
  /** Availability / stock caption. */
  availabilityLabel?: string | null;
  imageUrl?: string | null;
  /** Selling / UOM hints for validation. */
  unitOfMeasure?: string | null;
  sellingMode?: string | null;
};

export type ExitsProductSelectionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kind: ExitsProductSelectionKind;
  product: ExitsProductSelectionProduct | null;
  /** Prefill when editing an existing cart line; null/0 → blank for add. */
  initialValue?: number | null;
  max?: number | null;
  title: string;
  cancelLabel?: string;
  confirmLabel: string;
  priceRowLabel: string;
  quantityRowLabel: string;
  totalRowLabel: string;
  priceUnitLabel?: string;
  enterLabel?: string;
  stepperLabel?: string;
  decreaseLabel?: string;
  increaseLabel?: string;
  inputAriaLabel?: string;
  onConfirm: (value: number) => void;
  errorMessage?: string | null;
  metrics?: Partial<QuantityWeightInputMetrics>;
  testId?: string;
};

function productInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * Shared Product Selection Form Sheet — Add / Edit weight or quantity.
 * Shell: ExitsFormSheet · input: ExitsQuantityWeightInput.
 */
export function ExitsProductSelectionSheet({
  open,
  onOpenChange,
  kind,
  product,
  initialValue = null,
  max = null,
  title,
  cancelLabel = "Cancel",
  confirmLabel,
  priceRowLabel,
  quantityRowLabel,
  totalRowLabel,
  priceUnitLabel,
  enterLabel,
  stepperLabel,
  decreaseLabel,
  increaseLabel,
  inputAriaLabel,
  onConfirm,
  errorMessage = null,
  metrics,
  testId = "exits-product-selection",
}: ExitsProductSelectionSheetProps) {
  const precision = kind === "weight" ? 2 : 0;
  const step =
    kind === "weight"
      ? QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP
      : QUANTITY_WEIGHT_STEPPER_QTY_STEP;
  const min = kind === "weight" ? step : 1;

  const [mode, setMode] = useState<QuantityWeightInputMode>(
    QUANTITY_WEIGHT_DEFAULT_MODE,
  );
  const [value, setValue] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (open && !opened) {
      const seed =
        initialValue != null && initialValue > 0 ? initialValue : null;
      setValue(seed);
      setMode(QUANTITY_WEIGHT_DEFAULT_MODE);
      setOpened(true);
    } else if (!open) {
      setOpened(false);
    }
  }, [initialValue, open, opened]);

  const unitPrice = product?.unitPrice ?? 0;
  const total =
    value != null && Number.isFinite(value) && value > 0
      ? roundMoney(unitPrice * value)
      : null;

  const sellingMode =
    product?.sellingMode ?? (kind === "weight" ? "ByWeight" : "PerItem");
  const unitOfMeasure =
    product?.unitOfMeasure ?? (kind === "weight" ? "kg" : "piece");

  const valid =
    value != null &&
    isValidQuantity(value, unitOfMeasure, sellingMode) &&
    (max == null || !Number.isFinite(max) || value <= max + 1e-9);

  const overMax =
    value != null && max != null && Number.isFinite(max) && value > max + 1e-9;

  const qtyDisplay = useMemo(() => {
    if (value == null) return null;
    return `${formatQuantityValue(value, precision)} ${product?.unitSuffix ?? ""}`.trim();
  }, [value, precision, product?.unitSuffix]);

  if (!product) return null;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!valid || value == null) return;
    onConfirm(value);
    onOpenChange(false);
  };

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      testId={testId}
      panelId={`${testId}-panel`}
      onSubmit={submit}
      formTestId={`${testId}-form`}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            className="min-w-0 flex-1"
            data-testid={`${testId}-cancel`}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="submit"
            variant="default"
            tone="primary"
            className="min-w-0 flex-1"
            data-testid={`${testId}-confirm`}
            disabled={!valid}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="exits-product-selection" data-kind={kind}>
        <div className="exits-product-selection__summary">
          <div className="exits-product-selection__media" aria-hidden>
            {product.imageUrl ? (
              <img src={product.imageUrl} alt="" />
            ) : (
              <span>{productInitial(product.name)}</span>
            )}
          </div>
          <div className="exits-product-selection__copy">
            <p className="exits-product-selection__name">{product.name}</p>
            <p className="exits-product-selection__price">
              <MoneyDisplay amount={unitPrice} />
              {priceUnitLabel ? ` ${priceUnitLabel}` : null}
            </p>
            {product.availabilityLabel ? (
              <p className="exits-product-selection__availability">
                {product.availabilityLabel}
              </p>
            ) : null}
          </div>
        </div>

        <ExitsQuantityWeightInput
          value={value}
          onValueChange={(next) => setValue(next)}
          unitSuffix={product.unitSuffix}
          precision={precision}
          step={step}
          min={min}
          max={max}
          mode={mode}
          onModeChange={setMode}
          autoFocusEnter={open}
          metrics={metrics}
          enterLabel={enterLabel}
          stepperLabel={stepperLabel}
          decreaseLabel={decreaseLabel}
          increaseLabel={increaseLabel}
          inputAriaLabel={inputAriaLabel}
          testId={`${testId}-input`}
        />

        {overMax || errorMessage ? (
          <p
            role="alert"
            className="exits-product-selection__error"
            data-testid={`${testId}-error`}
          >
            {errorMessage ??
              `Maximum available is ${formatQuantityValue(max ?? 0, precision)} ${product.unitSuffix}`}
          </p>
        ) : null}

        {total != null && valid ? (
          <div
            className="exits-product-selection__calc"
            data-testid={`${testId}-calc`}
            aria-live="polite"
          >
            <div className="exits-product-selection__calc-row">
              <span>{priceRowLabel}</span>
              <span>
                <MoneyDisplay amount={unitPrice} />
                {priceUnitLabel ? ` ${priceUnitLabel}` : null}
              </span>
            </div>
            <div className="exits-product-selection__calc-row">
              <span>{quantityRowLabel}</span>
              <span>{qtyDisplay}</span>
            </div>
            <div
              className={cn(
                "exits-product-selection__calc-row",
                "exits-product-selection__calc-row--total",
              )}
            >
              <span>{totalRowLabel}</span>
              <MoneyDisplay amount={total} />
            </div>
          </div>
        ) : null}
      </div>
    </ExitsFormSheet>
  );
}
