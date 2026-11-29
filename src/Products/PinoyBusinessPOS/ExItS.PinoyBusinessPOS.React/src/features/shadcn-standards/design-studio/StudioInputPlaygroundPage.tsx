import { useMemo, useState } from "react";
import { Input } from "@/components/shadcn/input";
import {
  INPUT_FOCUS_MOTION_DEFAULT,
  INPUT_FOCUS_MOTION_LABELS,
  INPUT_FOCUS_MOTION_PRESETS,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import { Label } from "@/components/shadcn/label";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsSearchInput } from "@/components/exits/ExitsSearchInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Button } from "@/components/shadcn/button";
import { formatJsxProps } from "@/features/ui-standards/copyUiSnippet";
import {
  StudioComponentPlayground,
  StudioPropGroup,
} from "@/features/shadcn-standards/design-studio/StudioComponentPlayground";
import {
  StudioInheritControl,
  type InheritSource,
} from "@/features/shadcn-standards/design-studio/StudioInheritControl";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { STUDIO_SHAPE_OPTIONS, type StudioShape } from "@/features/shadcn-standards/design-studio/studio-shapes";
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  labelStudioShape,
  mapAppearanceToControlSize,
  type ExitsSizeToken,
} from "@/lib/design/exits-token-inheritance";

const TYPES = ["text", "search", "password", "number", "email"] as const;

const SIZE_OPTIONS: { value: ExitsSizeToken; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "default", label: "Default" },
  { value: "lg", label: "Large" },
];

/** Live production expandable search — Motion shared-layout morph. */
function StudioExpandableSearchSample() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="w-full max-w-sm">
      <ExitsExpandableSearch
        layoutGroupId="studio-input-expandable"
        shape="pill"
        value={query}
        onValueChange={setQuery}
        expanded={expanded}
        onExpandedChange={setExpanded}
        label="Search"
        placeholder="Search tasks…"
        data-testid="studio-expandable-search"
      />
    </div>
  );
}

export function StudioInputPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [focusSource, setFocusSource] = useState<InheritSource>("auto");
  const [customFocusMotion, setCustomFocusMotion] = useState<InputFocusMotion>(
    INPUT_FOCUS_MOTION_DEFAULT,
  );
  const [type, setType] = useState<(typeof TYPES)[number]>("text");
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [required, setRequired] = useState(false);
  const [value, setValue] = useState("");
  const [shapeSource, setShapeSource] = useState<InheritSource>("auto");
  const [customShape, setCustomShape] = useState<StudioShape>("soft");
  const [sizeSource, setSizeSource] = useState<InheritSource>("auto");
  const [customSize, setCustomSize] = useState<ExitsSizeToken>("default");

  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;
  const size = sizeSource === "auto" ? ("auto" as const) : customSize;
  const focusMotion =
    focusSource === "auto" ? ("auto" as const) : customFocusMotion;
  const resolvedGlobalSize = mapAppearanceToControlSize({
    size: controls.size,
    density: controls.density,
  });
  const resolvedGlobalFocus = controls.fieldFocusMotion;

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      type: type === "text" ? undefined : type,
      size: sizeSource === "auto" ? undefined : customSize === "default" ? undefined : customSize,
      shape: shapeSource === "auto" ? undefined : customShape,
      focusMotion: focusSource === "auto" ? undefined : customFocusMotion,
      disabled: disabled || undefined,
      readOnly: readOnly || undefined,
      required: required || undefined,
      "aria-invalid": invalid || undefined,
      placeholder: "Jordan Reyes",
    });
    if (!props) return `<Input placeholder="Jordan Reyes" />`;
    return `<Input\n${props}\n/>`;
  }, [
    customFocusMotion,
    customShape,
    customSize,
    disabled,
    focusSource,
    invalid,
    readOnly,
    required,
    shapeSource,
    sizeSource,
    type,
  ]);

  return (
    <StudioComponentPlayground
      testId="studio-input-page"
      usageTestId="studio-input-focus-animations-usage"
      title="Input"
      description="Unified Field Foundation — Auto inherits shape · size · focus (Signature Accent Edge). Custom overrides one property. Required * uses Label required."
      meta="ext field appearance global-default · ext field focus signature-accent-edge · components/shadcn/input"
      panel={panel}
      previewAlign="start"
      gallery={[
        {
          id: "basic",
          caption: "Text",
          span: 2,
          node: (
            <Input size={size} shape={shape} placeholder="Jordan Reyes" aria-label="Basic" />
          ),
        },
        {
          id: "search",
          caption: "Search",
          span: 2,
          node: (
            <ExitsSearchInput
              size={size}
              shape={shape}
              placeholder="Search…"
              aria-label="Search sample"
              data-testid="studio-input-search"
              clearable={false}
            />
          ),
        },
        {
          id: "expandable-search",
          caption: "Expandable Search (shared)",
          span: 2,
          node: <StudioExpandableSearchSample />,
        },
        {
          id: "required",
          caption: "Required *",
          node: (
            <div className="studio-cp__preview-field space-y-1.5">
              <Label htmlFor="studio-input-gallery-required" required>
                Display name
              </Label>
              <Input
                id="studio-input-gallery-required"
                size={size}
                shape={shape}
                required
                aria-required
                placeholder="Jordan Reyes"
                data-testid="studio-input-required"
              />
            </div>
          ),
        },
        {
          id: "invalid",
          caption: "Invalid",
          node: (
            <Input
              size={size}
              shape={shape}
              aria-invalid
              defaultValue="abc"
              aria-label="Invalid"
            />
          ),
        },
        {
          id: "disabled",
          caption: "Disabled",
          node: <Input size={size} shape={shape} placeholder="Disabled" disabled />,
        },
        ...INPUT_FOCUS_MOTION_PRESETS.map((preset) => ({
          id: `focus-${preset}`,
          caption: `focusMotion="${preset}"`,
          span: 2 as const,
          node: (
            <Input
              size={size}
              shape={shape}
              focusMotion={preset}
              placeholder={`Focus · ${preset}`}
              aria-label={`Focus ${preset}`}
              data-testid={`studio-input-focus-${preset}`}
            />
          ),
        })),
      ]}
      preview={
        <div className="studio-cp__preview-field space-y-1.5">
          <Label htmlFor="studio-input-focus-live" required={required}>
            Display name
          </Label>
          <Input
            id="studio-input-focus-live"
            size={size}
            shape={shape}
            type={type}
            focusMotion={focusMotion}
            placeholder="Focus this field…"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={disabled}
            readOnly={readOnly}
            required={required || undefined}
            aria-required={required || undefined}
            aria-invalid={invalid || undefined}
            data-testid="studio-input-focus-animations-live"
          />
          {invalid ? (
            <p className="m-0 text-xs text-destructive">Enter a valid value.</p>
          ) : (
            <p className="m-0 text-xs text-muted-foreground">
              focusMotion=&quot;{focusMotion}&quot; · shape {shapeSource}
              {required ? " · required" : ""}
            </p>
          )}
        </div>
      }
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Shape"
              source={shapeSource}
              onSourceChange={setShapeSource}
              resolvedLabel={labelStudioShape(controls.fieldShape)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={STUDIO_SHAPE_OPTIONS}
              testId="studio-input-shape-inherit"
            />
            <StudioInheritControl
              title="Size"
              source={sizeSource}
              onSourceChange={setSizeSource}
              resolvedLabel={resolvedGlobalSize}
              customValue={customSize}
              onCustomValueChange={setCustomSize}
              options={SIZE_OPTIONS}
              testId="studio-input-size-inherit"
            />
            <StudioInheritControl
              title="Focus"
              source={focusSource}
              onSourceChange={setFocusSource}
              resolvedLabel={INPUT_FOCUS_MOTION_LABELS[resolvedGlobalFocus]}
              customValue={customFocusMotion}
              onCustomValueChange={setCustomFocusMotion}
              options={INPUT_FOCUS_MOTION_PRESETS.map((value) => ({
                value,
                label: INPUT_FOCUS_MOTION_LABELS[value],
              }))}
              testId="studio-input-focus-inherit"
            />
          </StudioPropGroup>
          <StudioPropGroup title="Appearance">
            <div className="studio-cp__prop-grid">
              <div className="space-y-1">
                <Label htmlFor="studio-input-type">Type</Label>
                <Select
                  value={type}
                  onValueChange={(v) => setType(v as (typeof TYPES)[number])}
                >
                  <SelectTrigger id="studio-input-type" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Motion (legacy preset control)">
            <div className="space-y-1">
              <Label htmlFor="studio-input-focus-preset">
                Focus animation (Custom shortcut)
              </Label>
              <Select
                value={
                  focusSource === "auto"
                    ? resolvedGlobalFocus
                    : customFocusMotion
                }
                onValueChange={(v) => {
                  setFocusSource("custom");
                  setCustomFocusMotion(v as InputFocusMotion);
                }}
              >
                <SelectTrigger
                  id="studio-input-focus-preset"
                  size="sm"
                  data-testid="studio-input-focus-animations-preset"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INPUT_FOCUS_MOTION_PRESETS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {INPUT_FOCUS_MOTION_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="States">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={required}
                  onChange={(e) => setRequired(e.target.checked)}
                  data-testid="studio-input-focus-animations-required"
                />
                Required *
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={invalid}
                  onChange={(e) => setInvalid(e.target.checked)}
                  data-testid="studio-input-focus-animations-invalid"
                />
                Invalid
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                  data-testid="studio-input-focus-animations-disabled"
                />
                Disabled
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={readOnly}
                  onChange={(e) => setReadOnly(e.target.checked)}
                  data-testid="studio-input-focus-animations-readonly"
                />
                Read-only
              </label>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Accessibility">
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="studio-input-focus-animations-reduced"
              onClick={() =>
                controls.setReducedMotionPreview(!controls.reducedMotionPreview)
              }
            >
              Reduced motion: {controls.reducedMotionPreview ? "On" : "Off"}
            </Button>
          </StudioPropGroup>
        </>
      }
      jsx={jsx}
    />
  );
}
