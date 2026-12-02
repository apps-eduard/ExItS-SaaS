import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Monitor, Moon, PanelsTopLeft, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import {
  ExitsMotionSheet,
  exitsMotionSheetSpring,
} from "@/components/exits/ExitsMotionSheet";
import { AppearancePrimaryColorSelector } from "@/features/shadcn-standards/design-studio/AppearancePrimaryColorSelector";
import {
  useDesignStudioControls,
  type StudioShape,
} from "@/features/shadcn-standards/design-studio/studio-controls";
import { EXITS_DESIGN_SYSTEM_VALUE } from "@/features/shadcn-standards/design-studio/studio-design-system";
import { STUDIO_SHAPE_OPTIONS } from "@/features/shadcn-standards/design-studio/studio-shapes";
import { StudioSegmentedControl } from "@/features/shadcn-standards/design-studio/StudioSegmentedControl";
import { DESIGN_STUDIO_HREF } from "@/components/exits/ShellDesignStudioButton";
import {
  INPUT_FOCUS_MOTION_LABELS,
  INPUT_FOCUS_MOTION_PRESETS,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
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

function restoreAppearanceTriggerFocus(event: Event) {
  event.preventDefault();
  document
    .querySelector<HTMLElement>('[data-testid="ui-standards-appearance-trigger"]')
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
 * Appearance Preferences — shared ExitsMotionSheet (mobile bottom / desktop side).
 * Studio preview persistence (`exits.design-studio.v1`) — does not overwrite production Preferences.
 */
export function AppearanceDrawer({ open, onOpenChange }: Props) {
  const controls = useDesignStudioControls();
  const reduceMotion = useReducedMotion() || controls.reducedMotionPreview;

  const footer = (
    <>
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
      {import.meta.env.DEV ? (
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
      ) : null}
    </>
  );

  return (
    <ExitsMotionSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Appearance Preferences"
      description="Personalize your ExItS experience. Preview changes apply temporarily."
      testId="appearance-preferences-sheet"
      onCloseAutoFocus={restoreAppearanceTriggerFocus}
      footer={footer}
      className={cn(
        "exits-appearance-drawer exits-shadcn-scope",
      )}
      contentClassName="exits-appearance__body"
    >
      <div
        className="exits-appearance__scoped"
        data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
        data-exs-theme={controls.resolvedTheme}
        data-exs-primary={controls.palette}
        data-reduced-motion={reduceMotion ? "true" : undefined}
      >
        <PreferencesSection index={0} reduceMotion={reduceMotion}>
          <StudioSegmentedControl
            label="Theme"
            value={controls.theme}
            options={THEME_OPTIONS}
            onChange={controls.setTheme}
          />
        </PreferencesSection>

        <PreferencesSection index={1} reduceMotion={reduceMotion}>
          <div className="exits-appearance__field">
            <div className="exits-appearance__label" id="appearance-palette">
              Primary color
            </div>
            <AppearancePrimaryColorSelector
              value={controls.palette}
              onChange={controls.setPalette}
            />
          </div>
        </PreferencesSection>

        <PreferencesSection index={2} reduceMotion={reduceMotion}>
          <div className="exits-appearance__shapes" data-testid="appearance-component-shapes">
            <div className="exits-appearance__shapes-head">
              <h3 className="exits-appearance__shapes-title">Component Shapes</h3>
              <p className="exits-appearance__hint">
                Choose your preferred button, field and badge shapes.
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
          </div>
        </PreferencesSection>

        <PreferencesSection index={3} reduceMotion={reduceMotion}>
          <div
            className="exits-appearance__field"
            data-testid="appearance-field-focus-motion"
          >
            <Label
              htmlFor="appearance-field-focus"
              className="exits-appearance__label"
            >
              Field focus animation
            </Label>
            <p className="exits-appearance__hint mb-2">
              Global Auto preset for Input · Textarea · fields using
              focusMotion=&quot;auto&quot;. Default: Signature Accent Edge.
            </p>
            <Select
              value={controls.fieldFocusMotion}
              onValueChange={(value) =>
                controls.setFieldFocusMotion(value as InputFocusMotion)
              }
            >
              <SelectTrigger
                id="appearance-field-focus"
                size="sm"
                data-testid="appearance-field-focus-select"
                aria-label="Field focus animation"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INPUT_FOCUS_MOTION_PRESETS.map((preset) => (
                  <SelectItem key={preset} value={preset}>
                    {INPUT_FOCUS_MOTION_LABELS[preset]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </PreferencesSection>

        <PreferencesSection index={4} reduceMotion={reduceMotion}>
          <div className="exits-appearance__field exits-appearance__switch-row">
            <div>
              <Label htmlFor="appearance-reduced-motion" className="exits-appearance__label">
                Reduce motion
              </Label>
              <p className="exits-appearance__hint">Simplifies motion while you preview.</p>
            </div>
            <Switch
              id="appearance-reduced-motion"
              checked={controls.reducedMotionPreview}
              onCheckedChange={controls.setReducedMotionPreview}
              aria-label="Reduce motion preview"
            />
          </div>
        </PreferencesSection>
      </div>
    </ExitsMotionSheet>
  );
}
