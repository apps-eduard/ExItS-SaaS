import { useCallback, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BellRing,
  Building2,
  Phone,
  Plus,
  SlidersHorizontal,
  Store,
  Users,
} from "lucide-react";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import {
  QUICK_ACTIONS_COUNT_WEIGHT,
  QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT,
  QUICK_ACTIONS_DEFAULT_SIZE,
  QUICK_ACTIONS_DEFAULT_STROKE,
  QUICK_ACTIONS_ELEVATIONS,
  QUICK_ACTIONS_GLOBAL_DEFAULT_COMMAND,
  QUICK_ACTIONS_GLOBAL_ELEVATION,
  QUICK_ACTIONS_GLOBAL_ROW_GAP_PX,
  QUICK_ACTIONS_LABEL_WEIGHTS,
  QUICK_ACTIONS_METRIC_RANGES,
  QUICK_ACTIONS_SIZES,
  QUICK_ACTIONS_STROKE_WIDTHS,
  quickActionsMetricsFromSize,
  type QuickActionsElevation,
  type QuickActionsLabelWeight,
  type QuickActionsMetrics,
  type QuickActionsSize,
  type QuickActionsStrokeWidth,
} from "@/features/ui-standards/quick-actions-global-default";

type SizePreset = QuickActionsSize | "custom";
type ShapeMode = "auto" | "soft" | "pill" | "custom";
type PreviewWidth = "mobile" | "tablet" | "desktop";

const PREVIEW_WIDTHS: { id: PreviewWidth; label: string; maxWidth: string }[] = [
  { id: "mobile", label: "Mobile", maxWidth: "22rem" },
  { id: "tablet", label: "Tablet", maxWidth: "36rem" },
  { id: "desktop", label: "Desktop", maxWidth: "100%" },
];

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

function buildActions(opts: {
  showCounts: boolean;
  urgent: boolean;
  many: boolean;
  counts: { business: number; lent: number; owe: number; people: number };
}): ExitsQuickActionItem[] {
  const base: ExitsQuickActionItem[] = [
    {
      id: "business",
      tone: "business",
      label: "Business",
      Icon: Building2,
      badge: opts.showCounts ? opts.counts.business : undefined,
      onClick: () => undefined,
    },
    {
      id: "lent",
      tone: "lent",
      label: "Lent",
      Icon: ArrowUpRight,
      badge: opts.showCounts ? opts.counts.lent : undefined,
      onClick: () => undefined,
    },
    {
      id: "owe",
      tone: "owe",
      label: "Owe",
      Icon: ArrowDownLeft,
      badge: opts.showCounts ? opts.counts.owe : undefined,
      badgeUrgent: opts.urgent,
      onClick: () => undefined,
    },
    {
      id: "stores",
      tone: "stores",
      label: "Stores",
      Icon: Store,
      onClick: () => undefined,
    },
    {
      id: "people",
      tone: "people",
      label: "People",
      Icon: Users,
      badge: opts.showCounts ? opts.counts.people : undefined,
      onClick: () => undefined,
    },
  ];

  if (!opts.many) return base;

  return [
    ...base,
    {
      id: "call",
      tone: "contact",
      label: "Call",
      Icon: Phone,
      onClick: () => undefined,
    },
    {
      id: "remind",
      tone: "remind",
      label: "Remind",
      Icon: BellRing,
      badge: opts.showCounts ? 99 : undefined,
      onClick: () => undefined,
    },
    {
      id: "options",
      tone: "neutral",
      label: "Options",
      Icon: SlidersHorizontal,
      onClick: () => undefined,
    },
    {
      id: "add",
      tone: "add",
      label: "Add",
      Icon: Plus,
      onClick: () => undefined,
    },
  ];
}

/** Geometry demo: 1 digit · 2 digit · multi · overflow-ready */
const DEFAULT_COUNTS = { business: 1, lent: 2, owe: 12, people: 99 };

export function StudioQuickActionsPlayground() {
  const md = quickActionsMetricsFromSize("md");
  const [preset, setPreset] = useState<SizePreset>(QUICK_ACTIONS_DEFAULT_SIZE);
  const [metrics, setMetrics] = useState<QuickActionsMetrics>(md);
  const [shape, setShape] = useState<ShapeMode>("auto");
  const [showCounts, setShowCounts] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [overflowDemo, setOverflowDemo] = useState(false);
  const [preview, setPreview] = useState<PreviewWidth>("desktop");
  const [counts, setCounts] = useState(DEFAULT_COUNTS);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const markCustom = useCallback(() => setPreset("custom"), []);

  const applyPreset = (next: SizePreset) => {
    setPreset(next);
    if (next === "custom") return;
    setMetrics(quickActionsMetricsFromSize(next));
  };

  const patchMetric = <K extends keyof QuickActionsMetrics>(
    key: K,
    value: QuickActionsMetrics[K],
  ) => {
    markCustom();
    setMetrics((prev) => ({ ...prev, [key]: value }));
  };

  const resetDefaults = () => {
    setPreset(QUICK_ACTIONS_DEFAULT_SIZE);
    setMetrics(quickActionsMetricsFromSize(QUICK_ACTIONS_DEFAULT_SIZE));
    setShape("auto");
    setShowCounts(true);
    setUrgent(false);
    setOverflowDemo(false);
    setPreview("desktop");
    setCounts(DEFAULT_COUNTS);
  };

  const maxRadius = Math.floor(metrics.containerPx / 2);
  const clampedRadius = Math.min(metrics.radiusPx, maxRadius);

  const actions = useMemo(
    () =>
      buildActions({
        showCounts,
        urgent,
        many: overflowDemo || preview === "mobile",
        counts,
      }),
    [showCounts, urgent, overflowDemo, preview, counts],
  );

  const configSnippet = useMemo(() => {
    const sizeProp =
      preset === "custom" ? "md /* custom metrics */" : preset;
    return `<ExitsQuickActions
  size="${sizeProp}"
  shape="${shape}"
  cornerRadiusPx={${clampedRadius}}
  metrics={{
    containerPx: ${metrics.containerPx},
    iconPx: ${metrics.iconPx},
    radiusPx: ${clampedRadius},
    labelPx: ${metrics.labelPx},
    labelWeight: ${metrics.labelWeight},
    countBadgePx: ${metrics.countBadgePx},
    countWeight: ${metrics.countWeight},
    labelGapPx: ${metrics.labelGapPx},
    rowGapPx: ${metrics.rowGapPx},
    iconStrokeWidth: ${metrics.iconStrokeWidth},
    elevation: "${metrics.elevation}",
  }}
  actions={[/* Business · Lent · Owe · Stores · People */]}
/>`;
  }, [preset, shape, clampedRadius, metrics]);

  const onCopy = async () => {
    const ok = await copyUiSnippet(configSnippet);
    setCopyState(ok ? "ok" : "fail");
    window.setTimeout(() => setCopyState("idle"), 1600);
  };

  const previewMax =
    PREVIEW_WIDTHS.find((p) => p.id === preview)?.maxWidth ?? "100%";

  const sizeSelectValue = preset;
  const sizeOptions = [...QUICK_ACTIONS_SIZES, "custom"] as const;

  return (
    <div className="space-y-6" data-testid="studio-quick-actions-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Advanced Quick Actions playground ·{" "}
        <code>{QUICK_ACTIONS_GLOBAL_DEFAULT_COMMAND}</code>. Presets load locked
        ladder values; any slider switches to <strong>Custom</strong>. Icon and
        container sizes are independent. Overrides use the shared{" "}
        <code>metrics</code> API — not playground-only CSS.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="neutral"
          onClick={resetDefaults}
          data-testid="studio-qa-reset"
        >
          Reset to Global Defaults
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="primary"
          onClick={() => void onCopy()}
          data-testid="studio-qa-copy"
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
          data-testid="studio-qa-controls"
        >
          <p className="m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Controls
          </p>

          <div className="grid grid-cols-2 gap-3">
            <SelectRow
              label="Size preset"
              value={sizeSelectValue}
              options={sizeOptions}
              testId="studio-qa-size"
              format={(v) => String(v).toUpperCase()}
              onChange={(v) => applyPreset(v as SizePreset)}
            />
            <SelectRow
              label="Shape"
              value={shape}
              options={["auto", "soft", "pill", "custom"] as const}
              testId="studio-qa-shape"
              format={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
              onChange={(v) => {
                setShape(v);
                if (v === "soft" && preset !== "custom") {
                  setMetrics((prev) => ({
                    ...prev,
                    radiusPx: quickActionsMetricsFromSize(preset).radiusPx,
                  }));
                }
              }}
            />

            <SliderRow
              label="Container size"
              value={metrics.containerPx}
              min={QUICK_ACTIONS_METRIC_RANGES.containerPx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.containerPx.max}
              testId="studio-qa-container"
              onChange={(n) => {
                markCustom();
                setMetrics((prev) => ({
                  ...prev,
                  containerPx: n,
                  radiusPx: Math.min(prev.radiusPx, Math.floor(n / 2)),
                }));
              }}
            />
            <SliderRow
              label="Icon size"
              value={metrics.iconPx}
              min={QUICK_ACTIONS_METRIC_RANGES.iconPx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.iconPx.max}
              testId="studio-qa-icon"
              onChange={(n) => patchMetric("iconPx", n)}
            />
            <SelectRow
              label="Icon stroke"
              value={metrics.iconStrokeWidth as QuickActionsStrokeWidth}
              options={QUICK_ACTIONS_STROKE_WIDTHS}
              testId="studio-qa-stroke"
              onChange={(n) => patchMetric("iconStrokeWidth", n)}
            />
            <SliderRow
              label="Corner radius"
              value={clampedRadius}
              min={0}
              max={maxRadius}
              testId="studio-qa-radius"
              onChange={(n) => {
                markCustom();
                if (shape === "auto" || shape === "pill") setShape("custom");
                setMetrics((prev) => ({ ...prev, radiusPx: n }));
              }}
            />
            <SliderRow
              label="Label font size"
              value={metrics.labelPx}
              min={QUICK_ACTIONS_METRIC_RANGES.labelPx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.labelPx.max}
              testId="studio-qa-label-size"
              onChange={(n) => patchMetric("labelPx", n)}
            />
            <SelectRow
              label="Label weight"
              value={metrics.labelWeight as QuickActionsLabelWeight}
              options={QUICK_ACTIONS_LABEL_WEIGHTS}
              testId="studio-qa-label-weight"
              onChange={(n) => patchMetric("labelWeight", n)}
            />
            <SliderRow
              label="Count Badge size"
              value={metrics.countBadgePx}
              min={QUICK_ACTIONS_METRIC_RANGES.countBadgePx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.countBadgePx.max}
              testId="studio-qa-count-size"
              onChange={(n) => patchMetric("countBadgePx", n)}
            />
            <SelectRow
              label="Count weight"
              value={metrics.countWeight as QuickActionsLabelWeight}
              options={QUICK_ACTIONS_LABEL_WEIGHTS}
              testId="studio-qa-count-weight"
              onChange={(n) => patchMetric("countWeight", n)}
            />
            <SliderRow
              label="Label gap"
              value={metrics.labelGapPx}
              min={QUICK_ACTIONS_METRIC_RANGES.labelGapPx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.labelGapPx.max}
              testId="studio-qa-label-gap"
              onChange={(n) => patchMetric("labelGapPx", n)}
            />
            <SliderRow
              label="Action spacing"
              value={metrics.rowGapPx}
              min={QUICK_ACTIONS_METRIC_RANGES.rowGapPx.min}
              max={QUICK_ACTIONS_METRIC_RANGES.rowGapPx.max}
              testId="studio-qa-row-gap"
              onChange={(n) => patchMetric("rowGapPx", n)}
            />
            <SelectRow
              label="Elevation"
              value={metrics.elevation}
              options={QUICK_ACTIONS_ELEVATIONS}
              testId="studio-qa-elevation"
              onChange={(v) =>
                patchMetric("elevation", v as QuickActionsElevation)
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showCounts}
                onChange={(e) => setShowCounts(e.target.checked)}
                data-testid="studio-qa-counts"
              />
              Count badges
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => setUrgent(e.target.checked)}
                data-testid="studio-qa-urgent"
              />
              Urgent Owe
            </label>
            <label className="inline-flex items-center gap-2 text-sm col-span-2">
              <input
                type="checkbox"
                checked={overflowDemo}
                onChange={(e) => setOverflowDemo(e.target.checked)}
                data-testid="studio-qa-overflow"
              />
              Overflow scroll demo
            </label>
          </div>

          {showCounts ? (
            <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
              {(
                [
                  ["business", "Business"],
                  ["lent", "Lent"],
                  ["owe", "Owe"],
                  ["people", "People"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex flex-col gap-1 text-xs">
                  <span className="text-muted-foreground">{label} count</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    className="h-9 rounded-md border border-border bg-background px-2 text-sm tabular-nums"
                    value={counts[key]}
                    onChange={(e) =>
                      setCounts((prev) => ({
                        ...prev,
                        [key]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    data-testid={`studio-qa-count-${key}`}
                  />
                </label>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-4 min-w-0">
          <div
            className="rounded-[var(--exs-radius-card,1rem)] border border-border/60 bg-card/40 p-4"
            data-testid="studio-qa-live"
            style={{ maxWidth: previewMax }}
          >
            <Label className="mb-2 block text-xs text-muted-foreground">
              Live · {preset.toUpperCase()} · {shape} · container{" "}
              {metrics.containerPx} · icon {metrics.iconPx} · badge{" "}
              {metrics.countBadgePx} · stroke {metrics.iconStrokeWidth}
            </Label>
            <ExitsQuickActions
              ariaLabel="Studio quick actions"
              testId="studio-quick-actions"
              size={preset === "custom" ? "md" : preset}
              metrics={metrics}
              shape={shape}
              cornerRadiusPx={clampedRadius}
              actions={actions}
            />
          </div>

          <div
            className="flex flex-wrap gap-2"
            data-testid="studio-qa-preview-widths"
          >
            {PREVIEW_WIDTHS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={
                  preview === p.id
                    ? "rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                    : "rounded-md border border-border px-2.5 py-1 text-xs"
                }
                onClick={() => setPreview(p.id)}
                data-testid={`studio-qa-preview-${p.id}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="m-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Narrow host · overflow
            </p>
            <div
              className="max-w-[16rem] overflow-x-auto rounded-[var(--exs-radius-card,1rem)] border border-border/60 p-3"
              data-testid="studio-qa-narrow"
            >
              <ExitsQuickActions
                ariaLabel="Narrow quick actions"
                testId="studio-quick-actions-narrow"
                size={preset === "custom" ? "md" : preset}
                metrics={metrics}
                shape={shape}
                cornerRadiusPx={clampedRadius}
                actions={buildActions({
                  showCounts,
                  urgent,
                  many: true,
                  counts,
                })}
              />
            </div>
          </div>

          <pre
            className="max-h-48 overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 text-[11px] leading-relaxed"
            data-testid="studio-qa-config"
          >
            {configSnippet}
          </pre>
        </div>
      </div>

      <p className="m-0 text-[11px] text-muted-foreground">
        Production defaults remain MD · stroke {QUICK_ACTIONS_DEFAULT_STROKE} ·
        label {QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT} · count{" "}
        {QUICK_ACTIONS_COUNT_WEIGHT} · spacing {QUICK_ACTIONS_GLOBAL_ROW_GAP_PX}
        px · elevation {QUICK_ACTIONS_GLOBAL_ELEVATION}. Studio changes do not
        write Preferences.
      </p>
    </div>
  );
}
