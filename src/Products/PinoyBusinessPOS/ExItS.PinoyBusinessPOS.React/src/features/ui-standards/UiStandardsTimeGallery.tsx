import { useState, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { INPUT_SAMPLES, UiStandardsQinput, type InputSample } from "@/features/ui-standards/UiStandardsInputGallery";
import { radioAccent } from "@/features/ui-standards/UiStandardsRadioGallery";
import { DROPDOWN_STANDARD_COLOR, UiStandardsQdropdown } from "@/features/ui-standards/UiStandardsDropdownGallery";

const SOFT_GLASS_TIME_PRIMARY = "var(--exits-primary)";
const SOFT_GLASS_TIME_INK = "#ffffff";

/**
 * Quasar-style time picker samples for the Form Components pilot.
 * Showcase only — not a product time picker.
 * @see https://quasar.dev/vue-components/time
 */
export {
  TIME_PICKER_SAMPLE,
  TIME_RANGE_SAMPLE,
  UiStandardsQtime,
  displayTime,
  formatTime,
  hourFromClockDegrees,
  isTimeRangeValue,
  minuteFromClockDegrees,
  nowTime,
  parseTime,
  to12Hour,
  to24Hour,
  type TimeAppearance,
  type TimePickerValue,
  type TimeRangeValue,
  type TimeVariety,
} from "@/components/exits/exits-qtime";
import {
  TIME_PICKER_SAMPLE,
  TIME_RANGE_SAMPLE,
  UiStandardsQtime,
  displayTime,
  type TimeAppearance,
  type TimePickerValue,
  type TimeVariety,
} from "@/components/exits/exits-qtime";

const DEFAULT_TIME_INTENTS = ["Standard", "Primary", "Secondary"] as const;

function TimeColor({
  sample,
  testId,
  range = false,
  showNow = false,
  hour24 = false,
  disabled = false,
  appearance = "standard",
  variety = "clock",
  onDark = false,
}: {
  sample: InputSample;
  testId: string;
  range?: boolean;
  showNow?: boolean;
  hour24?: boolean;
  disabled?: boolean;
  appearance?: TimeAppearance;
  variety?: TimeVariety;
  onDark?: boolean;
}) {
  const [value, setValue] = useState<TimePickerValue>(range ? TIME_RANGE_SAMPLE : TIME_PICKER_SAMPLE);
  return (
    <UiStandardsQtime
      color={radioAccent(sample)}
      ink={sample.fg}
      value={value}
      range={range}
      showNow={showNow}
      hour24={hour24}
      disabled={disabled}
      appearance={appearance}
      variety={variety}
      onDark={onDark}
      onChange={setValue}
      testId={`${testId}-${sample.id}`}
    />
  );
}

function TimeRow({
  title,
  testId,
  ...rest
}: {
  title: string;
  testId: string;
  range?: boolean;
  showNow?: boolean;
  hour24?: boolean;
  disabled?: boolean;
  appearance?: TimeAppearance;
  variety?: TimeVariety;
}) {
  const [intents, setIntents] = useState<string[]>([...DEFAULT_TIME_INTENTS]);
  const samples = INPUT_SAMPLES.filter((sample) => intents.includes(sample.label));
  return (
    <div className="ui-standards-q-example" data-testid={testId}>
      <div className="ui-standards-q-example__label">{title}</div>
      <div className="ui-standards-qdate-intents">
        <UiStandardsQdropdown
          label="Intent"
          color={DROPDOWN_STANDARD_COLOR}
          value=""
          values={intents}
          options={INPUT_SAMPLES.map((sample) => sample.label)}
          multiple
          standard
          onChangeValues={setIntents}
          testId={`${testId}-intents`}
        />
      </div>
      <div className="ui-standards-q-example__row">
        {samples.map((sample) => (
          <TimeColor key={sample.id} sample={sample} testId={testId} {...rest} />
        ))}
      </div>
    </div>
  );
}

/**
 * Soft Glass time UI sample — hour / minute / AM·PM roll field + popover as glass.
 * Personal Soft Glass only; Organization Date glass unchanged.
 */
function SoftGlassTimeUiGlassSample(): ReactNode {
  const [value, setValue] = useState("21:00");
  const display = displayTime(value, false);
  return (
    <div
      className="ui-standards-soft-glass-ui-sample"
      data-shell="soft-glass"
      data-testid="ui-standard-time-soft-glass-ui-sample"
    >
      <div className="ui-standards-soft-glass-ui-sample__title">Soft Glass · Time UI</div>
      <p className="ui-standards-soft-glass-ui-sample__blurb">
        Column time picker (hour, minute, AM/PM) in Soft Glass. Same shell on mobile.
      </p>
      <div className="ui-standards-soft-glass-ui-sample__stack">
        <div className="ui-standards-date-preview-card ui-standards-date-preview-card--soft-glass ui-standards-soft-glass-ui-sample__field">
          <UiStandardsQinput
            label="Time"
            value={display}
            readOnly
            placeholder="hh:mm am"
            accent={SOFT_GLASS_TIME_PRIMARY}
            fill={SOFT_GLASS_TIME_PRIMARY}
            ink={SOFT_GLASS_TIME_INK}
            appearance="outlined"
            suffix={<Clock className="ui-standards-qinput__picker-icon" aria-hidden />}
            testId="ui-standard-time-soft-glass-ui-input"
          />
        </div>
        <UiStandardsQtime
          color={SOFT_GLASS_TIME_PRIMARY}
          ink={SOFT_GLASS_TIME_INK}
          value={value}
          appearance="soft-glass"
          variety="roll"
          showValue={false}
          formatPlacement="header"
          onChange={(next) => {
            if (typeof next === "string") setValue(next);
          }}
          testId="ui-standard-time-soft-glass-ui-roll"
        />
      </div>
    </div>
  );
}

/** Soft Glass Roll time samples — sits below the Time playground (not in the Time samples gallery). */
export function UiStandardsSoftGlassRollTimeSamples(): ReactNode {
  return (
    <div className="flex flex-col gap-4" data-testid="ui-standard-time-soft-glass-roll-samples">
      <SoftGlassTimeUiGlassSample />
      <TimeRow title="Soft Glass Roll" testId="ui-standard-time-soft-glass-roll" appearance="soft-glass" variety="roll" />
    </div>
  );
}

export function UiStandardsTimeGallery(): ReactNode {
  return (
    <div className="flex flex-col gap-4" data-testid="ui-standard-time-gallery">
      <TimeRow title="Standard" testId="ui-standard-time" />
      <TimeRow title="Soft Glass" testId="ui-standard-time-soft-glass" appearance="soft-glass" />
      <TimeRow title="Raised" testId="ui-standard-time-raised" appearance="raised" />
      <TimeRow title="Gradient" testId="ui-standard-time-gradient" appearance="gradient" />
      <TimeRow title="Flat" testId="ui-standard-time-flat" appearance="flat" />
      <TimeRow title="Roll" testId="ui-standard-time-roll" variety="roll" />
      <TimeRow title="24-hour" testId="ui-standard-time-24" hour24 />
      <TimeRow title="Now" testId="ui-standard-time-now" showNow />
      <TimeRow title="Range" testId="ui-standard-time-range" range />
      <TimeRow title="Disabled" testId="ui-standard-time-disabled" disabled />
    </div>
  );
}
