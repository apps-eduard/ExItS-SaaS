import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import {
  ExitsMotionSheet,
  exitsMotionSheetSpring,
} from "@/components/exits/ExitsMotionSheet";
import { AppearancePrimaryColorSelector } from "@/features/shadcn-standards/design-studio/AppearancePrimaryColorSelector";
import {
  mapPrimaryPreferenceToExs,
  EXITS_DESIGN_SYSTEM_VALUE,
  type ExsPrimaryPalette,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { STUDIO_SHAPE_OPTIONS } from "@/features/shadcn-standards/design-studio/studio-shapes";
import { StudioSegmentedControl } from "@/features/shadcn-standards/design-studio/StudioSegmentedControl";
import { usePreferences } from "@/hooks/usePreferences";
import type {
  ComponentShapePreference,
  PrimaryColorPreference,
  ThemePreference,
} from "@/lib/preferences/ui-preferences";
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

/** Studio five-swatch → production primary (same ids for the five locked palettes). */
function paletteToPrimary(palette: ExsPrimaryPalette): PrimaryColorPreference {
  return palette;
}

function restoreAppearanceTriggerFocus(event: Event) {
  event.preventDefault();
  document
    .querySelector<HTMLElement>(
      '[data-testid="shell-preferences-button"], [data-testid="personal-appearance-trigger"]',
    )
    ?.focus();
}

function PreferencesSection({
  children,
  index,
  reduceMotion,
}: {
  children: ReactNode;
  index: number;
  reduceMotion: boolean | null;
}) {
  if (reduceMotion) {
    return <div className="exits-appearance__section">{children}</div>;
  }
  return (
    <motion.div
      className="exits-appearance__section"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        ...exitsMotionSheetSpring,
        delay: 0.04 + index * 0.045,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Production Personal Appearance Preferences — persists to
 * `exits.pos-client.ui-preferences.v1` via PreferencesProvider.
 * Independent Button / Field / Badge shapes (not a single control-shape).
 */
export function PersonalAppearanceSheet({ open, onOpenChange }: Props) {
  const {
    preferences,
    setTheme,
    setPrimaryColor,
    setButtonShape,
    setFieldShape,
    setBadgeShape,
    setMotion,
    resetAppearanceDefaults,
  } = usePreferences();
  const osReduce = useReducedMotion();
  const reduceMotion = Boolean(osReduce) || preferences.motion === "reduced";
  const palette = mapPrimaryPreferenceToExs(preferences.primaryColor);

  const footer = (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={() => resetAppearanceDefaults()}
      data-testid="personal-appearance-reset"
    >
      <RotateCcw className="size-4" aria-hidden />
      Reset defaults
    </Button>
  );

  return (
    <ExitsMotionSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Appearance Preferences"
      description="Theme, primary color, and component shapes apply across Personal immediately."
      testId="appearance-preferences-sheet"
      onCloseAutoFocus={restoreAppearanceTriggerFocus}
      footer={footer}
      className={cn("exits-appearance-drawer exits-shadcn-scope")}
      contentClassName="exits-appearance__body"
    >
      <div
        className="exits-appearance__scoped"
        data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
        data-personal-appearance="true"
        data-reduced-motion={reduceMotion ? "true" : undefined}
      >
        <PreferencesSection index={0} reduceMotion={reduceMotion}>
          <StudioSegmentedControl
            label="Theme"
            value={preferences.theme}
            options={THEME_OPTIONS}
            onChange={setTheme}
          />
        </PreferencesSection>

        <PreferencesSection index={1} reduceMotion={reduceMotion}>
          <div className="exits-appearance__field">
            <div className="exits-appearance__label" id="personal-appearance-palette">
              Primary color
            </div>
            <AppearancePrimaryColorSelector
              value={palette}
              onChange={(next) => setPrimaryColor(paletteToPrimary(next))}
              labelledBy="personal-appearance-palette"
              testId="personal-appearance-primary-colors"
            />
          </div>
        </PreferencesSection>

        <PreferencesSection index={2} reduceMotion={reduceMotion}>
          <div className="exits-appearance__shapes" data-testid="personal-appearance-component-shapes">
            <div className="exits-appearance__shapes-head">
              <h3 className="exits-appearance__shapes-title">Component Shapes</h3>
              <p className="exits-appearance__hint">
                Choose your preferred button, field and badge shapes.
              </p>
            </div>

            <StudioSegmentedControl
              label="Buttons"
              value={preferences.buttonShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => setButtonShape(value as ComponentShapePreference)}
            />
            <StudioSegmentedControl
              label="Inputs & Selects"
              value={preferences.fieldShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => setFieldShape(value as ComponentShapePreference)}
            />
            <StudioSegmentedControl
              label="Badges"
              value={preferences.badgeShape}
              options={STUDIO_SHAPE_OPTIONS}
              onChange={(value) => setBadgeShape(value as ComponentShapePreference)}
            />
          </div>
        </PreferencesSection>

        <PreferencesSection index={3} reduceMotion={reduceMotion}>
          <div className="exits-appearance__field exits-appearance__switch-row">
            <div>
              <Label htmlFor="personal-appearance-reduced-motion" className="exits-appearance__label">
                Reduce motion
              </Label>
              <p className="exits-appearance__hint">Simplifies animation across Personal.</p>
            </div>
            <Switch
              id="personal-appearance-reduced-motion"
              checked={preferences.motion === "reduced"}
              onCheckedChange={(checked) => setMotion(checked ? "reduced" : "system")}
              aria-label="Reduce motion"
              data-testid="personal-appearance-reduced-motion"
            />
          </div>
        </PreferencesSection>
      </div>
    </ExitsMotionSheet>
  );
}
