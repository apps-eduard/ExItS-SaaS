import { ThemeControl } from "@/components/exits/ThemeControl";
import { PrimaryColorControl } from "@/components/exits/PrimaryColorControl";
import { ControlShapeControl } from "@/components/exits/ControlShapeControl";
import { TabStyleControl } from "@/components/exits/TabStyleControl";
import { MotionControl } from "@/components/exits/MotionControl";
import { useI18n } from "@/i18n/I18nProvider";
import { PreferencesSectionPanel } from "@/features/preferences/PreferencesSectionPanel";

/**
 * Appearance — Theme, Primary color, Button/control shape, Motion.
 * Component size and density are design-system owned (not user preferences).
 */
export function AppearancePreferences() {
  const { t } = useI18n();

  return (
    <PreferencesSectionPanel
      title={t("preferences.section.appearance")}
      titleId="preferences-appearance-heading"
      testId="preferences-section-appearance"
      surface="plain"
    >
      <div className="flex flex-col gap-5 px-4 pb-1">
        <ThemeControl />
        <PrimaryColorControl />
        <ControlShapeControl />
        <TabStyleControl />
        <MotionControl />
      </div>
    </PreferencesSectionPanel>
  );
}
