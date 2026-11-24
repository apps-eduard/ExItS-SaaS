import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Monitor, Moon, PanelsTopLeft, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
} from "@/components/shadcn/drawer";
import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import {
  STUDIO_PALETTES,
  STUDIO_PALETTE_SWATCH,
  useDesignStudioControls,
  type StudioDensity,
  type StudioPalette,
  type StudioShape,
  type StudioSize,
} from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  EXITS_DESIGN_SYSTEM_VALUE,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { STUDIO_SHAPE_OPTIONS } from "@/features/shadcn-standards/design-studio/studio-shapes";
import { StudioSegmentedControl } from "@/features/shadcn-standards/design-studio/StudioSegmentedControl";
import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { DESIGN_STUDIO_HREF } from "@/components/exits/ShellDesignStudioButton";
import type { ThemePreference } from "@/lib/preferences/ui-preferences";
import { cn } from "@/lib/utils";
import "@/features/shadcn-standards/design-studio/appearance-drawer.css";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const SIZE_OPTIONS: { value: StudioSize; label: string }[] = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

const DENSITY_OPTIONS: { value: StudioDensity; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "spacious", label: "Spacious" },
];

function useIsMobileDrawer() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return mobile;
}

function restoreAppearanceTriggerFocus(event: Event) {
  event.preventDefault();
  document
    .querySelector<HTMLElement>('[data-testid="ui-standards-appearance-trigger"]')
    ?.focus();
}

/**
 * Shared UI Standards Appearance surface — Animate UI Drawer (Radix foundation).
 * Grows with content up to the viewport; body scrolls only after full height.
 */
export function AppearanceDrawer({ open, onOpenChange }: Props) {
  const controls = useDesignStudioControls();
  const mobile = useIsMobileDrawer();

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      direction={mobile ? "bottom" : "right"}
      shouldScaleBackground={false}
      dismissible
    >
      <DrawerContent
        className={cn(
          "exits-appearance-drawer exits-shadcn-scope",
          mobile ? "exits-appearance-drawer--bottom" : "exits-appearance-drawer--side",
        )}
        data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
        data-exs-theme={controls.resolvedTheme}
        data-exs-primary={controls.palette}
        onCloseAutoFocus={restoreAppearanceTriggerFocus}
      >
        {mobile ? <DrawerHandle /> : null}

        <DrawerHeader className="exits-appearance-drawer__header border-b border-border">
          <DrawerTitle>UI Standards</DrawerTitle>
          <DrawerDescription>
            Appearance preview for ExItS 2030 Shadcn surfaces. Applies instantly. Does not overwrite
            production Preferences.
          </DrawerDescription>
        </DrawerHeader>

        <div className="exits-appearance__body">
          <div className="exits-appearance__field">
            <div className="exits-appearance__label">Animated theme</div>
            <p className="exits-appearance__hint">
              Animate UI wipe · Light → Dark → System. Shared ExitsThemeToggler.
            </p>
            <ExitsThemeToggler
              theme={controls.theme}
              resolvedTheme={controls.resolvedTheme}
              onThemeChange={controls.setTheme}
              data-testid="studio-theme-toggler"
            />
          </div>

          <StudioSegmentedControl
            label="Theme"
            value={controls.theme}
            options={THEME_OPTIONS}
            onChange={controls.setTheme}
          />

          <div className="exits-appearance__field">
            <div className="exits-appearance__label" id="appearance-palette">
              Primary color
            </div>
            <div
              className="exits-appearance__swatches"
              role="radiogroup"
              aria-labelledby="appearance-palette"
            >
              {STUDIO_PALETTES.map((palette) => {
                const meta = STUDIO_PALETTE_SWATCH[palette];
                const selected = controls.palette === palette;
                return (
                  <button
                    key={palette}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={meta.label}
                    className={cn("exits-appearance__swatch", selected && "is-selected")}
                    onClick={() => controls.setPalette(palette as StudioPalette)}
                  >
                    <span
                      className="exits-appearance__swatch-chip"
                      style={{ background: meta.hex }}
                      aria-hidden
                    >
                      {selected ? <Check className="size-3.5 text-white" strokeWidth={3} /> : null}
                    </span>
                    <span className="exits-appearance__swatch-label">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <StudioSegmentedControl
            label="Component size"
            value={controls.size}
            options={SIZE_OPTIONS}
            onChange={controls.setSize}
          />

          <StudioSegmentedControl
            label="Density"
            value={controls.density}
            options={DENSITY_OPTIONS}
            onChange={controls.setDensity}
          />

          <div className="exits-appearance__shapes" data-testid="appearance-component-shapes">
            <div className="exits-appearance__shapes-head">
              <h3 className="exits-appearance__shapes-title">Component Shapes</h3>
              <p className="exits-appearance__hint">
                Independent Standard / Soft / Pill radii for each surface. Live preview in Studio demos.
              </p>
            </div>

            <StudioSegmentedControl
              label="Buttons"
              value={controls.buttonShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => controls.setButtonShape(value as StudioShape)}
            />
            <StudioSegmentedControl
              label="Inputs & Selects"
              value={controls.fieldShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => controls.setFieldShape(value as StudioShape)}
            />
            <StudioSegmentedControl
              label="Badges"
              value={controls.badgeShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => controls.setBadgeShape(value as StudioShape)}
            />
            <StudioSegmentedControl
              label="Cards"
              value={controls.cardShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => controls.setCardShape(value as StudioShape)}
            />
            <StudioSegmentedControl
              label="Dialogs & Sheets"
              value={controls.overlayShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => controls.setOverlayShape(value as StudioShape)}
              hint="Bottom sheets round top corners only."
            />
          </div>

          <div className="exits-appearance__field exits-appearance__switch-row">
            <div>
              <Label htmlFor="appearance-reduced-motion" className="exits-appearance__label">
                Reduce motion
              </Label>
              <p className="exits-appearance__hint">Preview collapses transitions in the Studio.</p>
            </div>
            <Switch
              id="appearance-reduced-motion"
              checked={controls.reducedMotionPreview}
              onCheckedChange={controls.setReducedMotionPreview}
              aria-label="Reduce motion preview"
            />
          </div>
        </div>

        <DrawerFooter className="exits-appearance-drawer__footer flex-col sm:flex-col">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => controls.resetDefaults()}
            data-testid="ui-standards-appearance-reset"
          >
            <RotateCcw className="size-4" aria-hidden />
            Reset defaults
          </Button>
          <Button type="button" variant="ghost" className="w-full" asChild>
            <Link
              to={DESIGN_STUDIO_HREF}
              data-testid="ui-standards-appearance-open-studio"
              onClick={() => onOpenChange(false)}
            >
              <PanelsTopLeft className="size-4" aria-hidden />
              Open Design Studio
            </Link>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
