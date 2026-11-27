import { useMemo, useState } from "react";
import { Home, Loader2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  BUTTON_MOTION_PRESETS,
  type ButtonMotion,
} from "@/components/shadcn/button-motion";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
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

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
] as const;

const SIZE_OPTIONS: { value: ExitsSizeToken; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "default", label: "Default" },
  { value: "lg", label: "Large" },
];

const PRESET_LABELS: Record<ButtonMotion, string> = {
  none: "Cancel",
  press: "Save",
  ripple: "Add Sale",
  flip: "View Details",
  shimmer: "Upgrade",
};

export function StudioButtonPlaygroundPage({
  panel,
}: {
  panel?: StudioComponentPanel | null;
}) {
  const controls = useDesignStudioControls();
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>("default");
  const [motion, setMotion] = useState<ButtonMotion>("press");
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [shapeSource, setShapeSource] = useState<InheritSource>("auto");
  const [customShape, setCustomShape] = useState<StudioShape>("pill");
  const [sizeSource, setSizeSource] = useState<InheritSource>("auto");
  const [customSize, setCustomSize] = useState<ExitsSizeToken>("default");

  const resolvedGlobalSize = mapAppearanceToControlSize({
    size: controls.size,
    density: controls.density,
  });

  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;
  const size = sizeSource === "auto" ? ("auto" as const) : customSize;

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      variant: variant === "default" ? undefined : variant,
      size: sizeSource === "auto" ? undefined : customSize === "default" ? undefined : customSize,
      shape: shapeSource === "auto" ? undefined : customShape,
      motion: motion === "none" ? undefined : motion,
      disabled: disabled || undefined,
    });
    const label = loading ? "Loading" : PRESET_LABELS[motion];
    if (!props) return `<Button>${label}</Button>`;
    return `<Button\n${props}\n>\n  ${label}\n</Button>`;
  }, [customShape, customSize, disabled, loading, motion, shapeSource, sizeSource, variant]);

  return (
    <StudioComponentPlayground
      testId="studio-button-page"
      usageTestId="studio-button-animations-usage"
      title="Button"
      description="Shared shadcn Button — Auto inherits Appearance shape/size; Custom overrides only that property (Hybrid)."
      meta="components/shadcn/button"
      panel={panel}
      gallery={[
        {
          id: "variants",
          caption: "Variants",
          span: 2,
          node: (
            <div className="studio-cp__preview-row">
              <Button size={size} shape={shape}>
                Primary
              </Button>
              <Button size={size} shape={shape} variant="outline">
                Outline
              </Button>
              <Button size={size} shape={shape} variant="secondary">
                Secondary
              </Button>
              <Button size={size} shape={shape} variant="ghost">
                Ghost
              </Button>
              <Button size={size} shape={shape} variant="destructive">
                Destructive
              </Button>
            </div>
          ),
        },
        {
          id: "icon",
          caption: "Icon",
          node: (
            <Button size="icon" shape={shape} variant="outline" aria-label="Home">
              <Home className="size-4" aria-hidden />
            </Button>
          ),
        },
        {
          id: "disabled",
          caption: "Disabled",
          node: (
            <Button size={size} shape={shape} disabled>
              Disabled
            </Button>
          ),
        },
        ...BUTTON_MOTION_PRESETS.map((preset) => ({
          id: `motion-${preset}`,
          caption: `motion="${preset}"`,
          node: (
            <Button
              size={size}
              shape={shape}
              motion={preset}
              data-testid={`studio-button-motion-${preset}`}
            >
              {preset}
            </Button>
          ),
        })),
      ]}
      preview={
        <div className="studio-cp__preview-row">
          <Button
            type="button"
            size={size}
            shape={shape}
            variant={variant}
            motion={motion}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            data-testid="studio-button-animations-live"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Loading
              </>
            ) : (
              PRESET_LABELS[motion]
            )}
          </Button>
          <Button size={size} shape={shape} variant={variant} motion={motion} disabled>
            Disabled
          </Button>
        </div>
      }
      controls={
        <>
          <StudioPropGroup title="Inheritance">
            <StudioInheritControl
              title="Shape"
              source={shapeSource}
              onSourceChange={setShapeSource}
              resolvedLabel={labelStudioShape(controls.buttonShape)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={STUDIO_SHAPE_OPTIONS}
              testId="studio-button-shape-inherit"
            />
            <StudioInheritControl
              title="Size"
              source={sizeSource}
              onSourceChange={setSizeSource}
              resolvedLabel={resolvedGlobalSize}
              customValue={customSize}
              onCustomValueChange={setCustomSize}
              options={SIZE_OPTIONS}
              testId="studio-button-size-inherit"
            />
          </StudioPropGroup>
          <StudioPropGroup title="Appearance">
            <div className="studio-cp__prop-grid">
              <div className="space-y-1">
                <Label htmlFor="studio-btn-variant">Variant</Label>
                <Select
                  value={variant}
                  onValueChange={(v) => setVariant(v as (typeof VARIANTS)[number])}
                >
                  <SelectTrigger id="studio-btn-variant" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VARIANTS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Motion">
            <div className="space-y-1">
              <Label htmlFor="studio-btn-motion">Preset</Label>
              <Select
                value={motion}
                onValueChange={(v) => setMotion(v as ButtonMotion)}
              >
                <SelectTrigger
                  id="studio-btn-motion"
                  size="sm"
                  data-testid="studio-button-animations-preset"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUTTON_MOTION_PRESETS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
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
                  checked={disabled}
                  onChange={(e) => setDisabled(e.target.checked)}
                />
                Disabled
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={loading}
                  onChange={(e) => setLoading(e.target.checked)}
                />
                Loading
              </label>
            </div>
          </StudioPropGroup>
          <StudioPropGroup title="Accessibility">
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-testid="studio-button-animations-reduced"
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
