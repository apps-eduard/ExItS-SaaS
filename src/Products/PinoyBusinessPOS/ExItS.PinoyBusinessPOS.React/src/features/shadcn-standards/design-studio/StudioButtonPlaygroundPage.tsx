import { useMemo, useState } from "react";
import {
  Archive,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  CirclePause,
  Copy,
  Download,
  Ellipsis,
  Eye,
  FileDown,
  FileUp,
  Home,
  ListFilter,
  Loader2,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Share2,
  ShieldOff,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserMinus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  BUTTON_MOTION_DEFAULT,
  BUTTON_MOTION_PRESETS,
  type ButtonMotion,
} from "@/components/shadcn/button-motion";
import type {
  ButtonAppearance,
  ButtonElevation,
  ButtonGradientDirectionProp,
  ButtonTone,
} from "@/components/shadcn/button-foundation";
import {
  BUTTON_APPEARANCES,
  BUTTON_ELEVATION_DEFAULT,
  BUTTON_ELEVATIONS,
  BUTTON_FOUNDATION_SHAPES,
  BUTTON_SIZE_LADDER,
  BUTTON_TONES,
} from "@/features/ui-standards/button-appearance-global-default";
import {
  BUTTON_GRADIENT_DIRECTIONS,
  BUTTON_GRADIENT_DIRECTION_LABELS,
} from "@/features/ui-standards/button-gradient-global-default";
import {
  BUTTON_ACTION_PRESET_GROUPS,
  BUTTON_ACTION_PRESETS,
  type ButtonActionIconName,
} from "@/lib/design-system/exits-button-action-presets";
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
import type { StudioShape } from "@/features/shadcn-standards/design-studio/studio-shapes";
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import {
  labelStudioShape,
  mapAppearanceToControlSize,
} from "@/lib/design/exits-token-inheritance";

type StudioButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

const ACTION_ICON_MAP: Record<ButtonActionIconName, LucideIcon> = {
  Plus,
  ArrowRight,
  Pencil,
  Share2,
  Copy,
  Download,
  Upload,
  FileDown,
  FileUp,
  Printer,
  ListFilter,
  ArrowDownUp,
  RefreshCw,
  RotateCcw,
  Search,
  Ellipsis,
  Settings,
  ArrowLeft,
  Eye,
  Check,
  CircleCheck,
  Wallet,
  CirclePause,
  Archive,
  Trash2,
  UserMinus,
  ShieldOff,
  Sparkles,
  Star,
};

const PRESET_GROUP_CAPTIONS: Record<
  (typeof BUTTON_ACTION_PRESET_GROUPS)[number],
  string
> = {
  create: "Create",
  primary: "Primary",
  supporting: "Supporting",
  utility: "Utility",
  navigation: "Navigation",
  success: "Success",
  warning: "Warning",
  danger: "Danger",
  emphasis: "Emphasis",
};

function ActionPresetButton({
  presetId,
  size,
  shape,
}: {
  presetId: (typeof BUTTON_ACTION_PRESETS)[number]["id"];
  size: StudioButtonSize | "auto";
  shape: "auto" | "soft" | "pill";
}) {
  const preset = BUTTON_ACTION_PRESETS.find((p) => p.id === presetId);
  if (!preset) return null;
  const Icon = preset.icon ? ACTION_ICON_MAP[preset.icon] : null;
  const iconNode = Icon ? <Icon aria-hidden /> : null;
  return (
    <Button
      size={size}
      shape={shape}
      variant={preset.appearance}
      tone={preset.tone}
      motion={("motion" in preset ? preset.motion : undefined) ?? BUTTON_MOTION_DEFAULT}
      data-testid={`studio-button-preset-${preset.id}`}
    >
      {preset.iconPlacement === "leading" ? iconNode : null}
      {preset.label}
      {preset.iconPlacement === "trailing" ? iconNode : null}
    </Button>
  );
}

const SIZE_OPTIONS = [
  { value: "xs" as const, label: "XS · 28" },
  { value: "sm" as const, label: "SM · 32" },
  { value: "md" as const, label: "MD · 40" },
  { value: "lg" as const, label: "LG · 48" },
  { value: "xl" as const, label: "XL · 56" },
];

const SHAPE_OPTIONS = BUTTON_FOUNDATION_SHAPES.map((value) => ({
  value,
  label: value === "soft" ? "Soft" : "Pill",
}));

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
  const [appearance, setAppearance] =
    useState<ButtonAppearance>("solid");
  const [tone, setTone] = useState<ButtonTone>("primary");
  const [elevation, setElevation] =
    useState<ButtonElevation>(BUTTON_ELEVATION_DEFAULT);
  const [gradientDirection, setGradientDirection] =
    useState<ButtonGradientDirectionProp>("auto");
  const [motion, setMotion] = useState<ButtonMotion>(BUTTON_MOTION_DEFAULT);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [leadingIcon, setLeadingIcon] = useState(false);
  const [trailingIcon, setTrailingIcon] = useState(false);
  const [shapeSource, setShapeSource] = useState<InheritSource>("auto");
  const [customShape, setCustomShape] =
    useState<(typeof BUTTON_FOUNDATION_SHAPES)[number]>("soft");
  const [sizeSource, setSizeSource] = useState<InheritSource>("auto");
  const [customSize, setCustomSize] = useState<StudioButtonSize>("md");

  const resolvedGlobalSize = mapAppearanceToControlSize({
    size: controls.size,
    density: controls.density,
  });

  const shape = shapeSource === "auto" ? ("auto" as const) : customShape;
  const size = sizeSource === "auto" ? ("auto" as const) : customSize;

  const jsx = useMemo(() => {
    const props = formatJsxProps({
      variant: appearance === "solid" ? undefined : appearance,
      tone: tone === "primary" ? undefined : tone,
      elevation: elevation === BUTTON_ELEVATION_DEFAULT ? undefined : elevation,
      gradientDirection:
        appearance === "gradient" && gradientDirection !== "auto"
          ? gradientDirection
          : undefined,
      size: sizeSource === "auto" || customSize === "md" ? undefined : customSize,
      shape: shapeSource === "auto" ? undefined : customShape,
      motion: motion === BUTTON_MOTION_DEFAULT ? undefined : motion,
      disabled: disabled || undefined,
    });
    const label = loading ? "Loading" : PRESET_LABELS[motion];
    if (!props) return `<Button>${label}</Button>`;
    return `<Button\n${props}\n>\n  ${label}\n</Button>`;
  }, [
    appearance,
    customShape,
    customSize,
    disabled,
    elevation,
    gradientDirection,
    loading,
    motion,
    shapeSource,
    sizeSource,
    tone,
  ]);

  const liveLabel = loading ? "Loading" : PRESET_LABELS[motion];

  return (
    <StudioComponentPlayground
      testId="studio-button-page"
      usageTestId="studio-button-animations-usage"
      title="Button"
      description="Global Button Standard — Solid · Primary · Soft|Pill Auto · MD 40 · Press · Action Preset Registry. White FG on Solid/Raised/Gradient; Soft/Outline/Ghost use semantic ink."
      meta="ext button appearance global-default · exits-button-action-presets · components/shadcn/button"
      panel={panel}
      gallery={[
        {
          id: "appearances",
          caption: "Appearances · foreground",
          span: 2,
          node: (
            <div className="studio-cp__preview-row flex-wrap">
              {BUTTON_APPEARANCES.map((item) => (
                <Button
                  key={item}
                  size={size}
                  shape={shape}
                  variant={item}
                  tone={tone}
                  data-testid={`studio-button-appearance-${item}`}
                >
                  {item}
                </Button>
              ))}
            </div>
          ),
        },
        {
          id: "field-align",
          caption: "MD align · Input / Select / Button",
          span: 2,
          node: (
            <div
              className="studio-cp__preview-row items-end flex-wrap"
              data-testid="studio-button-field-align"
            >
              <Button size="md" shape={shape} variant="solid">
                Button MD
              </Button>
              <div className="text-muted-foreground text-xs self-center">
                Heights lock to 40px with Field MD
              </div>
            </div>
          ),
        },
        ...BUTTON_ACTION_PRESET_GROUPS.map((group) => {
          const presets = BUTTON_ACTION_PRESETS.filter((p) => p.group === group);
          return {
            id: `presets-${group}`,
            caption: `Presets · ${PRESET_GROUP_CAPTIONS[group]}`,
            span: 2 as const,
            node: (
              <div
                className="studio-cp__preview-row flex-wrap"
                data-testid={`studio-button-presets-${group}`}
              >
                {presets.map((preset) => (
                  <ActionPresetButton
                    key={preset.id}
                    presetId={preset.id}
                    size={size === "auto" ? "md" : size}
                    shape={shape}
                  />
                ))}
              </div>
            ),
          };
        }),
        {
          id: "form-footer",
          caption: "Form / dialog footer",
          span: 2,
          node: (
            <div
              className="studio-cp__preview-row flex-wrap justify-end"
              data-testid="studio-button-form-footer"
            >
              <ActionPresetButton
                presetId="cancel"
                size="md"
                shape={shape}
              />
              <ActionPresetButton presetId="save" size="md" shape={shape} />
              <ActionPresetButton
                presetId="confirm-deletion"
                size="md"
                shape={shape}
              />
            </div>
          ),
        },
        {
          id: "icon-only",
          caption: "Icon-only",
          span: 2,
          node: (
            <div
              className="studio-cp__preview-row flex-wrap"
              data-testid="studio-button-icon-only"
            >
              {(
                [
                  ["edit", Pencil, "Edit"],
                  ["delete", Trash2, "Delete"],
                  ["more", Ellipsis, "More"],
                  ["settings", Settings, "Settings"],
                  ["home", Home, "Home"],
                ] as const
              ).map(([id, Icon, label]) => {
                const preset =
                  id === "home"
                    ? null
                    : BUTTON_ACTION_PRESETS.find((p) => p.id === id);
                return (
                  <Button
                    key={id}
                    size="icon"
                    shape={shape}
                    variant={preset?.appearance ?? "outline"}
                    tone={preset?.tone ?? "neutral"}
                    aria-label={label}
                    data-testid={`studio-button-icon-only-${id}`}
                  >
                    <Icon aria-hidden />
                  </Button>
                );
              })}
            </div>
          ),
        },
        {
          id: "gradient-directions",
          caption: "Gradient directions",
          span: 2,
          node: (
            <div
              className="studio-cp__preview-row flex-wrap"
              data-testid="studio-button-gradient-directions"
            >
              {BUTTON_GRADIENT_DIRECTIONS.map((dir) => (
                <Button
                  key={dir}
                  size={size}
                  shape={shape}
                  variant="gradient"
                  tone={tone}
                  gradientDirection={dir}
                  data-testid={`studio-button-gradient-${dir}`}
                >
                  {BUTTON_GRADIENT_DIRECTION_LABELS[dir]}
                </Button>
              ))}
            </div>
          ),
        },
        {
          id: "auto-soft-pill",
          caption: "Auto (Preferences) · Custom Soft · Custom Pill",
          span: 2,
          node: (
            <div
              className="flex flex-wrap items-center gap-2"
              data-testid="studio-button-auto-soft-pill"
            >
              <Button
                size="md"
                shape="auto"
                variant="solid"
                data-testid="studio-button-shape-auto"
              >
                Auto
              </Button>
              <Button
                size="md"
                shape="soft"
                variant="solid"
                data-testid="studio-button-shape-soft"
              >
                Soft
              </Button>
              <Button
                size="md"
                shape="pill"
                variant="solid"
                data-testid="studio-button-shape-pill"
              >
                Pill
              </Button>
            </div>
          ),
        },
        {
          id: "matrix-soft",
          caption: "Custom Soft · matrix (fixed)",
          span: 2,
          node: (
            <div
              className="flex flex-wrap gap-2"
              data-testid="studio-button-matrix-soft"
            >
              {BUTTON_APPEARANCES.map((item) => (
                <Button
                  key={`soft-${item}`}
                  size="md"
                  shape="soft"
                  variant={item}
                  tone="primary"
                >
                  {item}
                </Button>
              ))}
            </div>
          ),
        },
        {
          id: "matrix-pill",
          caption: "Custom Pill · matrix (fixed)",
          span: 2,
          node: (
            <div
              className="flex flex-wrap gap-2"
              data-testid="studio-button-matrix-pill"
            >
              {BUTTON_APPEARANCES.map((item) => (
                <Button
                  key={`pill-${item}`}
                  size="md"
                  shape="pill"
                  variant={item}
                  tone="primary"
                >
                  {item}
                </Button>
              ))}
            </div>
          ),
        },
        {
          id: "sizes",
          caption: "Sizes · icon ladder",
          span: 2,
          node: (
            <div className="studio-cp__preview-row items-end flex-wrap">
              {(Object.keys(BUTTON_SIZE_LADDER) as StudioButtonSize[]).map(
                (s) => (
                  <Button key={s} size={s} shape={shape} variant="solid">
                    <Plus aria-hidden />
                    {s.toUpperCase()}
                  </Button>
                ),
              )}
            </div>
          ),
        },
        {
          id: "content",
          caption: "Icon placement",
          node: (
            <div className="studio-cp__preview-row flex-wrap">
              <Button size={size} shape={shape} variant="solid">
                <Plus aria-hidden />
                Leading
              </Button>
              <Button size={size} shape={shape} variant="outline" tone="neutral">
                Trailing
                <ChevronDown aria-hidden />
              </Button>
            </div>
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
            variant={appearance}
            tone={tone}
            elevation={elevation}
            gradientDirection={
              appearance === "gradient" ? gradientDirection : undefined
            }
            motion={motion}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            data-testid="studio-button-animations-live"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" aria-hidden />
                Loading
              </>
            ) : (
              <>
                {leadingIcon ? <Plus aria-hidden /> : null}
                {liveLabel}
                {trailingIcon ? <ChevronDown aria-hidden /> : null}
              </>
            )}
          </Button>
          <Button
            size={size}
            shape={shape}
            variant={appearance}
            tone={tone}
            elevation={elevation}
            gradientDirection={
              appearance === "gradient" ? gradientDirection : undefined
            }
            motion={motion}
            disabled
          >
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
              resolvedLabel={labelStudioShape(controls.buttonShape as StudioShape)}
              customValue={customShape}
              onCustomValueChange={setCustomShape}
              options={SHAPE_OPTIONS}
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
                <Label htmlFor="studio-btn-appearance">Treatment</Label>
                <Select
                  value={appearance}
                  onValueChange={(v) => setAppearance(v as ButtonAppearance)}
                >
                  <SelectTrigger
                    id="studio-btn-appearance"
                    size="sm"
                    data-testid="studio-button-appearance"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUTTON_APPEARANCES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="studio-btn-tone">Tone</Label>
                <Select
                  value={tone}
                  onValueChange={(v) => setTone(v as ButtonTone)}
                >
                  <SelectTrigger id="studio-btn-tone" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUTTON_TONES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="studio-btn-elevation">Elevation</Label>
                <Select
                  value={elevation}
                  onValueChange={(v) => setElevation(v as ButtonElevation)}
                >
                  <SelectTrigger id="studio-btn-elevation" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUTTON_ELEVATIONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {appearance === "gradient" ? (
                <div className="space-y-1">
                  <Label htmlFor="studio-btn-gradient-direction">
                    Gradient Direction
                  </Label>
                  <Select
                    value={gradientDirection}
                    onValueChange={(v) =>
                      setGradientDirection(v as ButtonGradientDirectionProp)
                    }
                  >
                    <SelectTrigger
                      id="studio-btn-gradient-direction"
                      size="sm"
                      data-testid="studio-button-gradient-direction"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto · Diagonal</SelectItem>
                      {BUTTON_GRADIENT_DIRECTIONS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {BUTTON_GRADIENT_DIRECTION_LABELS[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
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
          <StudioPropGroup title="Content / States">
            <div className="studio-cp__prop-toggles">
              <label>
                <input
                  type="checkbox"
                  checked={leadingIcon}
                  onChange={(e) => setLeadingIcon(e.target.checked)}
                />
                Leading icon
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={trailingIcon}
                  onChange={(e) => setTrailingIcon(e.target.checked)}
                />
                Trailing icon
              </label>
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
