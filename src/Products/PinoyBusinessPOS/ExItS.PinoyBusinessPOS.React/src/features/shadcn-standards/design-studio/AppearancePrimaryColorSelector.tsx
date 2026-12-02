import { Check } from "lucide-react";
import {
  STUDIO_PALETTES,
  STUDIO_PALETTE_SWATCH,
  type StudioPalette,
} from "@/features/shadcn-standards/design-studio/studio-controls";
import { cn } from "@/lib/utils";

type Props = {
  value: StudioPalette;
  onChange: (palette: StudioPalette) => void;
  labelledBy?: string;
  className?: string;
  testId?: string;
};

/**
 * Compact five-swatch primary color row — shared by Appearance Preferences + Design Studio.
 */
export function AppearancePrimaryColorSelector({
  value,
  onChange,
  labelledBy = "appearance-palette",
  className,
  testId = "appearance-primary-colors",
}: Props) {
  return (
    <div
      className={cn("exits-preferences-colors", className)}
      role="radiogroup"
      aria-labelledby={labelledBy}
      data-testid={testId}
    >
      {STUDIO_PALETTES.map((palette) => {
        const meta = STUDIO_PALETTE_SWATCH[palette];
        const selected = value === palette;
        return (
          <button
            key={palette}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={meta.label}
            data-selected={selected ? "true" : "false"}
            data-palette={palette}
            className={cn(
              "exits-preferences-color-option",
              selected && "is-selected",
            )}
            style={{
              ["--swatch-color" as string]: meta.hex,
              ["--swatch-on-solid" as string]: meta.onSolid,
            }}
            onClick={() => onChange(palette)}
          >
            <span className="exits-preferences-color-ring" aria-hidden>
              <span className="exits-preferences-color-swatch">
                {selected ? (
                  <Check className="exits-preferences-color-check" strokeWidth={3} aria-hidden />
                ) : null}
              </span>
            </span>
            <span className="exits-preferences-color-label">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );
}
