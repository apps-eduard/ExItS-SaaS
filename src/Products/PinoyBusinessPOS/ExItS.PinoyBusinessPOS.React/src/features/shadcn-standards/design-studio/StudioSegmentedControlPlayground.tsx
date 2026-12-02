import { useState } from "react";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import {
  SEGMENTED_CONTROL_APPEARANCES,
  SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  SEGMENTED_CONTROL_GLOBAL_DEFAULT_COMMAND,
  SEGMENTED_CONTROL_MD_SPACING,
  SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX,
  SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX,
  type SegmentedControlAppearance,
} from "@/features/ui-standards/segmented-control-global-default";
import type {
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_HOVER_MOTIONS,
  TABS_FAMILY_SELECTION_MOTIONS,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import { Label } from "@/components/shadcn/label";

type View = "mine" | "shared";
type OverflowView =
  | "first"
  | "middle-a"
  | "middle-b"
  | "middle-c"
  | "last";

export function StudioSegmentedControlPlayground() {
  const [value, setValue] = useState<View>("mine");
  const [overflowValue, setOverflowValue] = useState<OverflowView>("first");
  const [appearance, setAppearance] = useState<SegmentedControlAppearance>(
    SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  );
  const [selectionMotion, setSelectionMotion] =
    useState<TabsFamilySelectionMotion>("sliding");
  const [hoverMotion, setHoverMotion] =
    useState<TabsFamilyHoverMotion>("hover-glide");

  const options = [
    { value: "mine" as const, label: "My Records" },
    { value: "shared" as const, label: "Shared" },
  ];

  const overflowOptions = [
    { value: "first" as const, label: "First segment", count: 12 },
    {
      value: "middle-a" as const,
      label: "Long middle label A",
      count: 48,
    },
    {
      value: "middle-b" as const,
      label: "Very long middle label B",
      count: 99,
    },
    {
      value: "middle-c" as const,
      label: "Another long middle",
      count: 7,
    },
    { value: "last" as const, label: "Last segment end", count: 3 },
  ];

  return (
    <div className="space-y-6" data-testid="studio-segmented-playground">
      <p className="m-0 text-xs text-muted-foreground">
        Segmented Control · <code>{SEGMENTED_CONTROL_GLOBAL_DEFAULT_COMMAND}</code> ·
        closely related views. Equal-width track · Solid primary selection uses
        accessible <code>--exs-primary-solid</code> + white FG. Fit-content
        overflow uses shared <code>ExitsTabOverflow</code>.
      </p>
      <p className="m-0 text-xs text-muted-foreground" data-testid="studio-seg-md-spacing">
        MD spacing · height {SEGMENTED_CONTROL_MD_SPACING.heightPx} · track pad{" "}
        {SEGMENTED_CONTROL_MD_SPACING.trackPaddingPx} · pill{" "}
        {SEGMENTED_CONTROL_MD_SPACING.pillHeightPx} · type{" "}
        {SEGMENTED_CONTROL_MD_SPACING.typeSize}/{SEGMENTED_CONTROL_MD_SPACING.typeWeight} ·
        pad-x {SEGMENTED_CONTROL_MD_SPACING.segmentPadXPx} · icon{" "}
        {SEGMENTED_CONTROL_MD_SPACING.iconSizePx}/{SEGMENTED_CONTROL_MD_SPACING.iconGapPx}
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Appearance</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={appearance}
            onChange={(e) =>
              setAppearance(e.target.value as SegmentedControlAppearance)
            }
          >
            {SEGMENTED_CONTROL_APPEARANCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Selection</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={selectionMotion}
            onChange={(e) =>
              setSelectionMotion(e.target.value as TabsFamilySelectionMotion)
            }
          >
            {TABS_FAMILY_SELECTION_MOTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-muted-foreground">Hover</span>
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            value={hoverMotion}
            onChange={(e) =>
              setHoverMotion(e.target.value as TabsFamilyHoverMotion)
            }
          >
            {TABS_FAMILY_HOVER_MOTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="max-w-md space-y-2">
        <Label className="text-xs text-muted-foreground">Live</Label>
        <ExitsSegmentedControl
          label="Records view"
          hideLabel
          value={value}
          onChange={setValue}
          options={options}
          appearance={appearance}
          selectionMotion={selectionMotion}
          hoverMotion={hoverMotion}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Checkout equal-min · fulfillment {SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX}px ·
          period {SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX}px
        </Label>
        <div className="flex flex-col items-center gap-3">
          <ExitsSegmentedControl
            label="Fulfillment"
            hideLabel
            id="studio-seg-fulfillment"
            appearance="solid"
            shape="pill"
            size="md"
            fitContent
            minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX}
            value={value}
            onChange={setValue}
            options={[
              { value: "mine" as const, label: "Pickup" },
              { value: "shared" as const, label: "Delivery" },
            ]}
          />
          <ExitsSegmentedControl
            label="Period"
            hideLabel
            id="studio-seg-period"
            appearance="solid"
            shape="pill"
            size="md"
            fitContent
            minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX}
            value={overflowValue === "first" ? "first" : overflowValue === "last" ? "last" : "middle-a"}
            onChange={(next) => setOverflowValue(next as OverflowView)}
            options={[
              { value: "first" as const, label: "Morning" },
              { value: "middle-a" as const, label: "Afternoon" },
              { value: "last" as const, label: "Evening" },
            ]}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">
          Fit-content overflow · first / middle / last
        </Label>
        <div className="max-w-xs">
          <ExitsSegmentedControl
            label="Overflow segments"
            hideLabel
            id="studio-seg-overflow"
            fitContent
            overflowChevrons
            value={overflowValue}
            onChange={setOverflowValue}
            options={overflowOptions}
            appearance={appearance}
            selectionMotion={selectionMotion}
            hoverMotion={hoverMotion}
          />
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          Active: <strong>{overflowValue}</strong> · labels stay full width · no
          typography shrink
        </p>
      </div>

      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground">Appearance samples</Label>
        {SEGMENTED_CONTROL_APPEARANCES.map((a) => (
          <div key={a} className="max-w-md space-y-1">
            <p className="m-0 text-[0.7rem] uppercase tracking-wide text-muted-foreground">
              {a}
            </p>
            <ExitsSegmentedControl
              label={a}
              hideLabel
              id={`studio-seg-${a}`}
              value={value}
              onChange={setValue}
              options={options}
              appearance={a}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
