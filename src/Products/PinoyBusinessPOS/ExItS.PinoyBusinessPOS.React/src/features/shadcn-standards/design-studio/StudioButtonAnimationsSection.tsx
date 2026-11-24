import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  BUTTON_MOTION_PRESETS,
  BUTTON_MOTION_USAGE,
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
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
] as const;

const PRESET_LABELS: Record<ButtonMotion, string> = {
  none: "Cancel",
  press: "Save",
  ripple: "Add Sale",
  flip: "View Details",
  shimmer: "Upgrade",
};

const ANIMATED_PRESETS: ReadonlySet<ButtonMotion> = new Set([
  "press",
  "ripple",
  "flip",
  "shimmer",
]);

type StudioSize = "sm" | "default" | "lg";

function mapStudioSize(size: string): StudioSize {
  if (size === "sm") return "sm";
  if (size === "lg") return "lg";
  return "default";
}

/**
 * Design Studio — live shared Button motion presets (not demo-only clones).
 */
export function StudioButtonAnimationsSection() {
  const controls = useDesignStudioControls();
  const size = mapStudioSize(controls.size);
  const [preset, setPreset] = useState<ButtonMotion>("press");
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]>("default");
  const [loadingPreview, setLoadingPreview] = useState(false);

  const usage = useMemo(() => BUTTON_MOTION_USAGE[preset], [preset]);
  const previewLabel = loadingPreview ? "Loading" : PRESET_LABELS[preset];

  const selectPreset = (next: ButtonMotion) => {
    // Animated presets need motion on — clear Studio reduced-motion preview so flip is visible.
    if (ANIMATED_PRESETS.has(next) && controls.reducedMotionPreview) {
      controls.setReducedMotionPreview(false);
    }
    setPreset(next);
  };

  return (
    <div className="space-y-4" data-testid="studio-button-animations">
      <div
        className="flex min-h-[7.5rem] flex-col items-center justify-center gap-3 rounded-[var(--exs-radius-card,0.75rem)] border border-border bg-muted/25 px-4 py-5"
        data-testid="studio-button-animations-preview"
      >
        <p className="m-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Preview · motion=&quot;{preset}&quot;
          {controls.reducedMotionPreview ? " · reduced motion on" : ""}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size={size}
            variant={variant}
            motion={preset}
            disabled={loadingPreview}
            aria-busy={loadingPreview || undefined}
            data-testid="studio-button-animations-live"
          >
            {loadingPreview ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {previewLabel}
              </>
            ) : (
              previewLabel
            )}
          </Button>
          <Button
            type="button"
            size={size}
            variant={variant}
            motion={preset}
            disabled
          >
            Disabled
          </Button>
        </div>
        <p className="m-0 max-w-sm text-center text-xs text-muted-foreground">
          {controls.reducedMotionPreview
            ? "Reduced motion is on — pick flip again or turn it off below to see the animation."
            : "Click / tap the preview. No toast — watch the button."}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="studio-btn-motion">Animation</Label>
          <Select
            value={preset}
            onValueChange={(value) => selectPreset(value as ButtonMotion)}
          >
            <SelectTrigger
              id="studio-btn-motion"
              size={size === "sm" ? "sm" : size === "lg" ? "lg" : "md"}
              className="min-w-[9.5rem]"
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
        <div className="space-y-1.5">
          <Label htmlFor="studio-btn-variant">Variant</Label>
          <Select
            value={variant}
            onValueChange={(value) =>
              setVariant(value as (typeof VARIANTS)[number])
            }
          >
            <SelectTrigger
              id="studio-btn-variant"
              size={size === "sm" ? "sm" : size === "lg" ? "lg" : "md"}
              className="min-w-[9.5rem]"
            >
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
        <Button
          type="button"
          size={size}
          variant="outline"
          onClick={() =>
            controls.setReducedMotionPreview(!controls.reducedMotionPreview)
          }
          data-testid="studio-button-animations-reduced"
        >
          Reduced motion: {controls.reducedMotionPreview ? "On" : "Off"}
        </Button>
        <Button
          type="button"
          size={size}
          variant="ghost"
          onClick={() => setLoadingPreview((v) => !v)}
        >
          Loading: {loadingPreview ? "On" : "Off"}
        </Button>
      </div>

      <div className="space-y-1.5">
        <p className="m-0 text-xs font-medium text-muted-foreground">All presets</p>
        <div className="flex flex-wrap gap-2">
          {BUTTON_MOTION_PRESETS.map((item) => (
            <Button
              key={item}
              type="button"
              size={size}
              variant={variant}
              motion={item}
              disabled={loadingPreview}
              aria-busy={loadingPreview || undefined}
              data-testid={`studio-button-motion-${item}`}
              aria-pressed={preset === item}
              onClick={() => selectPreset(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant={variant} motion={preset}>
          sm
        </Button>
        <Button type="button" size="lg" variant={variant} motion={preset}>
          lg
        </Button>
      </div>

      <pre
        className="m-0 overflow-x-auto rounded-md border border-border bg-muted/40 p-3 text-xs leading-relaxed"
        data-testid="studio-button-animations-usage"
      >
        <code>{usage}</code>
      </pre>
    </div>
  );
}
