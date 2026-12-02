import { useMemo, useState } from "react";
import { ExitsPillStepper } from "@/components/exits/ExitsPillStepper";
import { ExitsProductSelectionSheet } from "@/components/exits/ExitsProductSelectionSheet";
import { ExitsQuantityWeightInput } from "@/components/exits/ExitsQuantityWeightInput";
import { Button } from "@/components/shadcn/button";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import {
  PILL_STEPPER_COMPACT,
  PILL_STEPPER_DEFAULT_METRICS,
  PILL_STEPPER_FULL,
  PILL_STEPPER_GLOBAL_DEFAULT_COMMAND,
  PILL_STEPPER_METRIC_RANGES,
  type PillStepperMetrics,
  type PillStepperSize,
} from "@/features/ui-standards/pill-stepper-global-default";
import {
  QUANTITY_WEIGHT_DEFAULT_METRICS,
  QUANTITY_WEIGHT_DEFAULT_MODE,
  QUANTITY_WEIGHT_INPUT_GLOBAL_DEFAULT_COMMAND,
  QUANTITY_WEIGHT_METRIC_RANGES,
  QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE,
  QUANTITY_WEIGHT_MODES,
  type QuantityWeightInputMetrics,
  type QuantityWeightInputMode,
} from "@/features/ui-standards/quantity-weight-input-global-default";
import type { ExitsShapeProp } from "@/lib/design/exits-token-inheritance";

const SAMPLE_PRODUCT = {
  name: "Fresh Tilapia",
  unitPrice: 180,
  unitSuffix: "kg",
  availabilityLabel: "12.5 kg available",
  unitOfMeasure: "kg",
  sellingMode: "ByWeight",
} as const;

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  testId,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  testId: string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums text-foreground">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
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
 * Design Studio — Quantity & Weight Input playground.
 * Live shared ExitsQuantityWeightInput + ExitsProductSelectionSheet.
 * Overrides stay local — never write Preferences.
 */
export function StudioQuantityWeightPlayground() {
  const [metrics, setMetrics] = useState<QuantityWeightInputMetrics>(
    QUANTITY_WEIGHT_DEFAULT_METRICS,
  );
  const [mode, setMode] = useState<QuantityWeightInputMode>(
    QUANTITY_WEIGHT_DEFAULT_MODE,
  );
  const [shape, setShape] = useState<ExitsShapeProp>("auto");
  const [value, setValue] = useState<number | null>(1.2);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pillSize, setPillSize] = useState<PillStepperSize>("full");
  const [pillMetrics, setPillMetrics] = useState<PillStepperMetrics>(
    PILL_STEPPER_DEFAULT_METRICS.full,
  );
  const [pillValue, setPillValue] = useState(1.2);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const patch = <K extends keyof QuantityWeightInputMetrics>(
    key: K,
    next: QuantityWeightInputMetrics[K],
  ) => {
    setMetrics((prev) => ({ ...prev, [key]: next }));
  };

  const patchPill = <K extends keyof PillStepperMetrics>(
    key: K,
    next: PillStepperMetrics[K],
  ) => {
    setPillMetrics((prev) => ({ ...prev, [key]: next }));
  };

  const resetDefaults = () => {
    setMetrics(QUANTITY_WEIGHT_DEFAULT_METRICS);
    setMode(QUANTITY_WEIGHT_DEFAULT_MODE);
    setShape("auto");
    setValue(1.2);
    setPillSize("full");
    setPillMetrics(PILL_STEPPER_DEFAULT_METRICS.full);
    setPillValue(1.2);
  };

  const configSnippet = useMemo(
    () => `<ExitsQuantityWeightInput
  value={${value ?? "null"}}
  onValueChange={(next) => {/* commit */}}
  unitSuffix="kg"
  precision={2}
  mode="${mode}"
  shape="${shape}"
  metrics={{
    enterHeightPx: ${metrics.enterHeightPx},
    enterFontSizePx: ${metrics.enterFontSizePx},
    enterFontWeight: ${metrics.enterFontWeight},
    stepperButtonPx: ${metrics.stepperButtonPx},
    stepperIconPx: ${metrics.stepperIconPx},
    stepperIconStroke: ${metrics.stepperIconStroke},
    stepperValueFontPx: ${metrics.stepperValueFontPx},
    stepperValueWeight: ${metrics.stepperValueWeight},
    quantityStep: ${metrics.quantityStep},
    weightStep: ${metrics.weightStep},
  }}
/>

<ExitsPillStepper
  size="${pillSize}"
  value={${pillValue}}
  decreaseLabel="Decrease"
  increaseLabel="Increase"
  onDecrement={() => {/* − */}}
  onIncrement={() => {/* + */}}
  metrics={{
    trackPaddingPx: ${pillMetrics.trackPaddingPx},
    buttonPx: ${pillMetrics.buttonPx},
    iconPx: ${pillMetrics.iconPx},
    iconStroke: ${pillMetrics.iconStroke},
    valueFontPx: ${pillMetrics.valueFontPx},
    valueWeight: ${pillMetrics.valueWeight},
  }}
/>`,
    [metrics, mode, shape, value, pillSize, pillValue, pillMetrics],
  );

  const onCopy = async () => {
    const ok = await copyUiSnippet(configSnippet);
    setCopyState(ok ? "ok" : "fail");
    window.setTimeout(() => setCopyState("idle"), 1600);
  };

  return (
    <div className="space-y-6" data-testid="studio-quantity-weight-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Quantity &amp; Weight Input · <code>{QUANTITY_WEIGHT_INPUT_GLOBAL_DEFAULT_COMMAND}</code>.
        Segment shape locked <code>{QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE}</code>. Controls preview
        only — shop Product Selection keeps locked defaults.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={resetDefaults}
          data-testid="studio-qw-reset"
        >
          Reset to Global Defaults
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="primary"
          onClick={() => void onCopy()}
          data-testid="studio-qw-copy"
        >
          {copyState === "ok"
            ? "Copied"
            : copyState === "fail"
              ? "Copy failed"
              : "Copy Configuration"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="default"
          tone="primary"
          onClick={() => setSheetOpen(true)}
          data-testid="studio-qw-open-sheet"
        >
          Open Product Selection Sheet
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
        <div
          className="space-y-3 rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-3"
          data-testid="studio-qw-controls"
        >
          <p className="m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Controls
          </p>

          <SelectRow
            label="Input mode"
            value={mode}
            options={QUANTITY_WEIGHT_MODES}
            testId="studio-qw-mode"
            onChange={setMode}
            format={(v) => (v === "enter" ? "Enter" : "Stepper")}
          />
          <SelectRow
            label="Field shape"
            value={shape}
            options={["auto", "soft", "pill", "standard"] as const}
            testId="studio-qw-shape"
            onChange={setShape}
          />

          <div className="grid grid-cols-2 gap-3">
            <SliderRow
              label="Enter height"
              value={metrics.enterHeightPx}
              min={QUANTITY_WEIGHT_METRIC_RANGES.enterHeightPx.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.enterHeightPx.max}
              testId="studio-qw-enter-h"
              onChange={(n) => patch("enterHeightPx", n)}
            />
            <SliderRow
              label="Enter font size"
              value={metrics.enterFontSizePx}
              min={QUANTITY_WEIGHT_METRIC_RANGES.enterFontSizePx.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.enterFontSizePx.max}
              testId="studio-qw-enter-fz"
              onChange={(n) => patch("enterFontSizePx", n)}
            />
            <SliderRow
              label="Enter font weight"
              value={metrics.enterFontWeight}
              min={QUANTITY_WEIGHT_METRIC_RANGES.enterFontWeight.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.enterFontWeight.max}
              step={100}
              unit=""
              testId="studio-qw-enter-fw"
              onChange={(n) => patch("enterFontWeight", n)}
            />
            <SliderRow
              label="Stepper button"
              value={metrics.stepperButtonPx}
              min={QUANTITY_WEIGHT_METRIC_RANGES.stepperButtonPx.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.stepperButtonPx.max}
              testId="studio-qw-stepper-btn"
              onChange={(n) => patch("stepperButtonPx", n)}
            />
            <SliderRow
              label="Icon size"
              value={metrics.stepperIconPx}
              min={QUANTITY_WEIGHT_METRIC_RANGES.stepperIconPx.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.stepperIconPx.max}
              testId="studio-qw-icon"
              onChange={(n) => patch("stepperIconPx", n)}
            />
            <SliderRow
              label="Icon stroke"
              value={metrics.stepperIconStroke}
              min={QUANTITY_WEIGHT_METRIC_RANGES.stepperIconStroke.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.stepperIconStroke.max}
              step={0.1}
              unit=""
              testId="studio-qw-stroke"
              onChange={(n) => patch("stepperIconStroke", Number(n.toFixed(1)))}
            />
            <SliderRow
              label="Stepper value size"
              value={metrics.stepperValueFontPx}
              min={QUANTITY_WEIGHT_METRIC_RANGES.stepperValueFontPx.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.stepperValueFontPx.max}
              testId="studio-qw-stepper-fz"
              onChange={(n) => patch("stepperValueFontPx", n)}
            />
            <SliderRow
              label="Qty increment"
              value={metrics.quantityStep}
              min={QUANTITY_WEIGHT_METRIC_RANGES.quantityStep.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.quantityStep.max}
              unit=""
              testId="studio-qw-qty-step"
              onChange={(n) => patch("quantityStep", n)}
            />
            <SliderRow
              label="Weight increment"
              value={metrics.weightStep}
              min={QUANTITY_WEIGHT_METRIC_RANGES.weightStep.min}
              max={QUANTITY_WEIGHT_METRIC_RANGES.weightStep.max}
              step={0.01}
              unit="kg"
              testId="studio-qw-weight-step"
              onChange={(n) => patch("weightStep", Number(n.toFixed(2)))}
            />
          </div>
        </div>

        <div
          className="space-y-4 rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-4"
          data-testid="studio-qw-preview"
        >
          <p className="m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Live preview · weight
          </p>
          <ExitsQuantityWeightInput
            value={value}
            onValueChange={(next) => setValue(next)}
            unitSuffix="kg"
            precision={2}
            mode={mode}
            onModeChange={setMode}
            shape={shape}
            metrics={metrics}
            enterLabel="Enter"
            stepperLabel="Stepper"
            decreaseLabel="Decrease weight"
            increaseLabel="Increase weight"
            inputAriaLabel="Weight"
            testId="studio-qw-input"
          />
        </div>
      </div>

      <ExitsProductSelectionSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        kind="weight"
        product={SAMPLE_PRODUCT}
        initialValue={value}
        max={12.5}
        title="Add weight"
        cancelLabel="Cancel"
        confirmLabel="Add to cart"
        priceRowLabel="Price"
        quantityRowLabel="Weight"
        totalRowLabel="Total"
        priceUnitLabel="/ kg"
        enterLabel="Enter"
        stepperLabel="Stepper"
        metrics={metrics}
        onConfirm={(next) => {
          setValue(next);
          setSheetOpen(false);
        }}
        testId="studio-qw-sheet"
      />

      <div
        className="space-y-4 rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-4"
        data-testid="studio-pill-stepper-section"
      >
        <p className="m-0 text-xs text-muted-foreground">
          Pill Stepper · <code>{PILL_STEPPER_GLOBAL_DEFAULT_COMMAND}</code> · Full{" "}
          {PILL_STEPPER_FULL.buttonPx}px · Compact {PILL_STEPPER_COMPACT.buttonPx}px · Soft
          Danger − · Solid Primary +.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectRow
            label="Pill size"
            value={pillSize}
            options={["full", "compact"] as const}
            testId="studio-pill-size"
            onChange={(next) => {
              setPillSize(next);
              setPillMetrics(PILL_STEPPER_DEFAULT_METRICS[next]);
            }}
            format={(v) => (v === "full" ? "Full" : "Compact")}
          />
          <SliderRow
            label="Track padding"
            value={pillMetrics.trackPaddingPx}
            min={PILL_STEPPER_METRIC_RANGES.trackPaddingPx.min}
            max={PILL_STEPPER_METRIC_RANGES.trackPaddingPx.max}
            testId="studio-pill-pad"
            onChange={(n) => patchPill("trackPaddingPx", n)}
          />
          <SliderRow
            label="Button size"
            value={pillMetrics.buttonPx}
            min={PILL_STEPPER_METRIC_RANGES.buttonPx.min}
            max={PILL_STEPPER_METRIC_RANGES.buttonPx.max}
            testId="studio-pill-btn"
            onChange={(n) => patchPill("buttonPx", n)}
          />
          <SliderRow
            label="Icon size"
            value={pillMetrics.iconPx}
            min={PILL_STEPPER_METRIC_RANGES.iconPx.min}
            max={PILL_STEPPER_METRIC_RANGES.iconPx.max}
            testId="studio-pill-icon"
            onChange={(n) => patchPill("iconPx", n)}
          />
          <SliderRow
            label="Icon stroke"
            value={pillMetrics.iconStroke}
            min={PILL_STEPPER_METRIC_RANGES.iconStroke.min}
            max={PILL_STEPPER_METRIC_RANGES.iconStroke.max}
            step={0.1}
            unit=""
            testId="studio-pill-stroke"
            onChange={(n) => patchPill("iconStroke", Number(n.toFixed(1)))}
          />
          <SliderRow
            label="Numeric font"
            value={pillMetrics.valueFontPx}
            min={PILL_STEPPER_METRIC_RANGES.valueFontPx.min}
            max={PILL_STEPPER_METRIC_RANGES.valueFontPx.max}
            testId="studio-pill-fz"
            onChange={(n) => patchPill("valueFontPx", n)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <ExitsPillStepper
            size={pillSize}
            value={pillValue.toFixed(1)}
            unitSuffix="kg"
            metrics={pillMetrics}
            decreaseLabel="Decrease"
            increaseLabel="Increase"
            onDecrement={() =>
              setPillValue((v) => Math.max(0.1, Number((v - 0.1).toFixed(1))))
            }
            onIncrement={() => setPillValue((v) => Number((v + 0.1).toFixed(1)))}
            testId="studio-pill-live"
          />
          <ExitsPillStepper
            size="compact"
            value="2"
            decreaseLabel="Decrease"
            increaseLabel="Increase"
            onDecrement={() => undefined}
            onIncrement={() => undefined}
            testId="studio-pill-compact-sample"
          />
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          Content-driven Form Sheet: open Product Selection above — short content should not
          scroll; tall content scrolls body only (header/footer stay).
        </p>
      </div>
    </div>
  );
}
