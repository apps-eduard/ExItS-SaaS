import { useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CalendarClock, CalendarDays } from "lucide-react";
import {
  INPUT_SAMPLES,
  UiStandardsQinput,
  type InputSample,
} from "@/features/ui-standards/UiStandardsInputGallery";
import { radioAccent } from "@/features/ui-standards/UiStandardsRadioGallery";
import { DROPDOWN_STANDARD_COLOR, UiStandardsQdropdown } from "@/features/ui-standards/UiStandardsDropdownGallery";
import {
  TIME_PICKER_SAMPLE,
  UiStandardsQtime,
  nowTime,
} from "@/features/ui-standards/UiStandardsTimeGallery";
import {
  SOFT_GLASS_DATETIME_DEFAULT_HOUR24,
  SOFT_GLASS_DATETIME_FORMAT_CHECKED_LABEL,
  SOFT_GLASS_DATETIME_FORMAT_UNCHECKED_LABEL,
} from "@/features/ui-standards/soft-glass-datetime-global-default";
import { useScalePresence } from "@/features/ui-standards/soft-glass-scale-presence";
import { Switch } from "@/components/ui/switch";

/** Preferences → Primary color (same as playgroundIntentColor for primary). */
const SOFT_GLASS_ROLL_PRIMARY = "var(--exits-primary)";
const SOFT_GLASS_ROLL_INK = "#ffffff";

/**
 * Quasar-style date picker samples for the locked Date picker standard.
 * Showcase only — not a product date picker.
 * @see https://quasar.dev/vue-components/date
 */
export {
  DATE_PICKER_SAMPLE,
  DATE_RANGE_SAMPLE,
  SOFT_GLASS_DATE_INPUT_PLACEHOLDER,
  SOFT_GLASS_DATETIME_INPUT_PLACEHOLDER,
  SOFT_GLASS_DATETIME_INPUT_PLACEHOLDER_24,
  UiStandardsQdate,
  isDateRangeValue,
  isoDateToDisplay,
  parseIsoDate,
  softGlassComboDateHeading,
  softGlassComboHeaderLabel,
  softGlassDateTimeDisplay,
  softGlassDateTimeInputPlaceholder,
  toIsoDate,
  todayIsoDate,
  type DateAppearance,
  type DatePickerValue,
  type DateRangeValue,
  type DateVariety,
} from "@/components/exits/exits-qdate";
import {
  DATE_PICKER_SAMPLE,
  DATE_RANGE_SAMPLE,
  UiStandardsQdate,
  isoDateToDisplay,
  softGlassComboDateHeading,
  softGlassDateTimeDisplay,
  todayIsoDate,
  SOFT_GLASS_DATE_INPUT_PLACEHOLDER,
  softGlassDateTimeInputPlaceholder,
  type DateAppearance,
  type DatePickerValue,
  type DateVariety,
} from "@/components/exits/exits-qdate";

const DEFAULT_DATE_INTENTS = ["Standard", "Primary", "Secondary"] as const;

function DateColor({
  sample,
  testId,
  range = false,
  showToday = false,
  disabled = false,
  appearance = "standard",
  variety = "calendar",
  onDark = false,
}: {
  sample: InputSample;
  testId: string;
  range?: boolean;
  showToday?: boolean;
  disabled?: boolean;
  appearance?: DateAppearance;
  variety?: DateVariety;
  onDark?: boolean;
}) {
  const [value, setValue] = useState<DatePickerValue>(range ? DATE_RANGE_SAMPLE : DATE_PICKER_SAMPLE);
  return (
    <UiStandardsQdate
      color={radioAccent(sample)}
      ink={sample.fg}
      value={value}
      range={range}
      showToday={showToday}
      disabled={disabled}
      appearance={appearance}
      variety={variety}
      onDark={onDark}
      onChange={setValue}
      testId={`${testId}-${sample.id}`}
    />
  );
}

function DateRow({
  title,
  testId,
  onDark = false,
  ...rest
}: {
  title: string;
  testId: string;
  onDark?: boolean;
  range?: boolean;
  showToday?: boolean;
  disabled?: boolean;
  appearance?: DateAppearance;
  variety?: DateVariety;
}) {
  const [intents, setIntents] = useState<string[]>([...DEFAULT_DATE_INTENTS]);
  const samples = INPUT_SAMPLES.filter((sample) => intents.includes(sample.label));
  const row = (
    <div className="ui-standards-q-example__row">
      {samples.map((sample) => (
        <DateColor key={sample.id} sample={sample} testId={testId} onDark={onDark} {...rest} />
      ))}
    </div>
  );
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
      {onDark ? <div className="ui-standards-qdate-dark">{row}</div> : row}
    </div>
  );
}

/** Soft Glass Roll · Primary, global default. Lock: soft-glass-datetime-global-default.ts */
function SoftGlassRollCard(): ReactNode {
  const [dateValue, setDateValue] = useState("");
  const [dateTimeDate, setDateTimeDate] = useState("");
  const [dateTimeTime, setDateTimeTime] = useState("");
  const [inlineDate, setInlineDate] = useState(DATE_PICKER_SAMPLE);
  const [inlineDateTimeDate, setInlineDateTimeDate] = useState(DATE_PICKER_SAMPLE);
  const [inlineDateTimeTime, setInlineDateTimeTime] = useState(TIME_PICKER_SAMPLE);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const dateMounted = useScalePresence(dateOpen);
  const dateTimeMounted = useScalePresence(dateTimeOpen);
  const [dateTimeHour24, setDateTimeHour24] = useState<boolean>(SOFT_GLASS_DATETIME_DEFAULT_HOUR24);
  const [dateTimeQuickOpen, setDateTimeQuickOpen] = useState(false);
  const dateText = dateValue ? isoDateToDisplay(dateValue) : "";
  const dateTimeText = softGlassDateTimeDisplay(dateTimeDate, dateTimeTime, dateTimeHour24);
  const liveDateTimeDate = dateTimeDate || todayIsoDate();
  const liveDateTimeTime = dateTimeTime || nowTime();
  const dateTimeHeaderYear = liveDateTimeDate.slice(0, 4);
  const dateTimeHeaderDate = softGlassComboDateHeading(liveDateTimeDate);
  const comboStyle = { "--qdate-color": SOFT_GLASS_ROLL_PRIMARY, "--qdate-ink": SOFT_GLASS_ROLL_INK } as CSSProperties;

  function openDatePop() {
    setDateTimeOpen(false);
    setDateOpen(true);
  }

  function openDateTimePop() {
    setDateOpen(false);
    setDateTimeQuickOpen(false);
    setDateTimeOpen(true);
  }

  function closeDatePop() {
    setDateOpen(false);
  }

  function closeDateTimePop() {
    setDateTimeQuickOpen(false);
    setDateTimeOpen(false);
  }

  function onComboNow() {
    setDateTimeDate(todayIsoDate());
    setDateTimeTime(nowTime());
    setDateTimeOpen(false);
  }

  function onComboSet() {
    setDateTimeDate(dateTimeDate || todayIsoDate());
    setDateTimeTime(dateTimeTime || nowTime());
    setDateTimeOpen(false);
  }

  return (
    <div
      className="ui-standards-soft-glass-roll-card"
      data-shell="soft-glass"
      data-testid="ui-standard-date-soft-glass-roll-card"
    >
      <div className="ui-standards-soft-glass-roll-card__title">Soft Glass Roll · Primary, global default</div>
      <div className="ui-standards-soft-glass-roll-card__inputs">
        <div
          className="ui-standards-soft-glass-roll-card__field"
          data-open={dateOpen ? "true" : undefined}
          data-testid="ui-standard-date-soft-glass-roll-date-field"
        >
          <div className="exits-sg-datetime">
            <div className="exits-sg-datetime__trigger" onClick={openDatePop}>
              <UiStandardsQinput
                label="Date"
                value={dateText}
                readOnly
                placeholder={SOFT_GLASS_DATE_INPUT_PLACEHOLDER}
                accent={SOFT_GLASS_ROLL_PRIMARY}
                fill={SOFT_GLASS_ROLL_PRIMARY}
                ink={SOFT_GLASS_ROLL_INK}
                appearance="outlined"
                clearable
                clearMark="reset"
                onClear={() => {
                  setDateValue("");
                  setDateOpen(false);
                }}
                suffix={<CalendarDays className="ui-standards-qinput__picker-icon" aria-hidden />}
                testId="ui-standard-date-soft-glass-roll-date-input"
              />
            </div>
          </div>
          {(() => {
            if (!dateMounted) return null;
            const datePop = (
              <div
                className="ui-standards-soft-glass-roll-card__pop exits-sg-datetime__panel--in-portal"
                data-exits-sg-datetime-panel=""
                data-transition="scale"
                data-state={dateOpen ? "open" : "closed"}
                data-testid="ui-standard-date-soft-glass-roll-date-pop"
              >
                <UiStandardsQdate
                  color={SOFT_GLASS_ROLL_PRIMARY}
                  ink={SOFT_GLASS_ROLL_INK}
                  value={dateValue || todayIsoDate()}
                  today={todayIsoDate()}
                  showToday
                  todayPlacement="header"
                  appearance="soft-glass"
                  variety="roll"
                  onChange={(next) => {
                    if (typeof next === "string") {
                      setDateValue(next);
                      setDateOpen(false);
                    }
                  }}
                  testId="ui-standard-date-soft-glass-roll"
                />
              </div>
            );
            if (typeof document === "undefined") return datePop;
            return createPortal(
              <div
                className="exits-sg-datetime__portal"
                data-state={dateOpen ? "open" : "closed"}
                data-testid="ui-standard-date-soft-glass-roll-date-portal"
              >
                <button
                  type="button"
                  className="exits-sg-datetime__scrim"
                  aria-label="Close"
                  data-testid="ui-standard-date-soft-glass-roll-date-scrim"
                  onClick={closeDatePop}
                />
                <div className="exits-sg-datetime__portal-stage" data-panels="date">
                  {datePop}
                </div>
              </div>,
              document.body,
            );
          })()}
        </div>
        <div
          className="ui-standards-soft-glass-roll-card__field ui-standards-soft-glass-roll-card__field--datetime"
          data-open={dateTimeOpen ? "true" : undefined}
          data-testid="ui-standard-date-soft-glass-roll-datetime-field"
        >
          <div className="exits-sg-datetime">
            <div className="exits-sg-datetime__trigger" onClick={openDateTimePop}>
              <UiStandardsQinput
                label="Date and time"
                value={dateTimeText}
                readOnly
                placeholder={softGlassDateTimeInputPlaceholder(dateTimeHour24)}
                accent={SOFT_GLASS_ROLL_PRIMARY}
                fill={SOFT_GLASS_ROLL_PRIMARY}
                ink={SOFT_GLASS_ROLL_INK}
                appearance="outlined"
                clearable
                clearMark="reset"
                onClear={() => {
                  setDateTimeDate("");
                  setDateTimeTime("");
                  setDateTimeOpen(false);
                }}
                suffix={<CalendarClock className="ui-standards-qinput__picker-icon" aria-hidden />}
                testId="ui-standard-date-soft-glass-roll-datetime-input"
              />
            </div>
          </div>
          {(() => {
            if (!dateTimeMounted) return null;
            const dateTimePop = (
              <div
                className="exits-sg-datetime__combo ui-standards-qdate ui-standards-qdate--soft-glass exits-sg-datetime__panel--in-portal"
                style={comboStyle}
                data-exits-sg-datetime-panel=""
                data-transition="scale"
                data-state={dateTimeOpen ? "open" : "closed"}
                data-testid="ui-standard-date-soft-glass-roll-datetime-pop"
              >
                <div className="ui-standards-qdate__header exits-sg-datetime__combo-header">
                  <button
                    type="button"
                    className="ui-standards-qdate__year"
                    tabIndex={-1}
                    data-testid="ui-standard-date-soft-glass-roll-dt-header-year"
                  >
                    {dateTimeHeaderYear}
                  </button>
                  <span className="ui-standards-qdate__selected">{dateTimeHeaderDate}</span>
                  <div className="exits-sg-datetime__combo-actions">
                    <div className="ui-standards-qtime__format ui-standards-qtime__format--header">
                      <Switch
                        checked={dateTimeHour24}
                        onCheckedChange={setDateTimeHour24}
                        aria-label="Hour format"
                        checkedLabel={SOFT_GLASS_DATETIME_FORMAT_CHECKED_LABEL}
                        uncheckedLabel={SOFT_GLASS_DATETIME_FORMAT_UNCHECKED_LABEL}
                        data-testid="ui-standard-date-soft-glass-roll-dt-time-24h"
                      />
                    </div>
                  </div>
                </div>
                <div
                  className="exits-sg-datetime__combo-body"
                  data-date-quick={dateTimeQuickOpen ? "true" : undefined}
                >
                  <UiStandardsQdate
                    color={SOFT_GLASS_ROLL_PRIMARY}
                    ink={SOFT_GLASS_ROLL_INK}
                    value={liveDateTimeDate}
                    appearance="soft-glass"
                    variety="roll"
                    embedded
                    showValue={false}
                    onQuickOpenChange={setDateTimeQuickOpen}
                    onChange={(next) => {
                      if (typeof next === "string") setDateTimeDate(next);
                    }}
                    testId="ui-standard-date-soft-glass-roll-dt-date"
                  />
                  {dateTimeQuickOpen ? null : (
                    <UiStandardsQtime
                      color={SOFT_GLASS_ROLL_PRIMARY}
                      ink={SOFT_GLASS_ROLL_INK}
                      value={liveDateTimeTime}
                      hour24={dateTimeHour24}
                      onHour24Change={setDateTimeHour24}
                      appearance="soft-glass"
                      variety="roll"
                      embedded
                      showValue={false}
                      onChange={(next) => {
                        if (typeof next === "string") setDateTimeTime(next);
                      }}
                      testId="ui-standard-date-soft-glass-roll-dt-time"
                    />
                  )}
                </div>
                <div className="exits-sg-datetime__combo-footer">
                  <button
                    type="button"
                    className="exits-sg-datetime__combo-cancel"
                    data-testid="ui-standard-date-soft-glass-roll-dt-cancel"
                    onClick={closeDateTimePop}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="exits-sg-datetime__combo-now"
                    data-testid="ui-standard-date-soft-glass-roll-dt-now"
                    onClick={onComboNow}
                  >
                    Now
                  </button>
                  <button
                    type="button"
                    className="ui-standards-qdate__set exits-sg-datetime__combo-set"
                    data-testid="ui-standard-date-soft-glass-roll-dt-set"
                    onClick={onComboSet}
                  >
                    Set
                  </button>
                </div>
              </div>
            );
            if (typeof document === "undefined") return dateTimePop;
            return createPortal(
              <div
                className="exits-sg-datetime__portal"
                data-state={dateTimeOpen ? "open" : "closed"}
                data-testid="ui-standard-date-soft-glass-roll-datetime-portal"
              >
                <button
                  type="button"
                  className="exits-sg-datetime__scrim"
                  aria-label="Close"
                  data-testid="ui-standard-date-soft-glass-roll-datetime-scrim"
                  onClick={closeDateTimePop}
                />
                <div className="exits-sg-datetime__portal-stage" data-panels="combo">
                  {dateTimePop}
                </div>
              </div>,
              document.body,
            );
          })()}
        </div>
      </div>
      <div className="ui-standards-soft-glass-roll-card__grid">
        <div className="ui-standards-soft-glass-roll-card__sample" data-testid="ui-standard-date-soft-glass-roll-calendar">
          <div className="ui-standards-soft-glass-roll-card__label">Roll calendar glass</div>
          <UiStandardsQdate
            color={SOFT_GLASS_ROLL_PRIMARY}
            ink={SOFT_GLASS_ROLL_INK}
            value={inlineDate}
            appearance="soft-glass"
            variety="roll"
            onChange={(next) => {
              if (typeof next === "string") setInlineDate(next);
            }}
            testId="ui-standard-date-soft-glass-roll-inline"
          />
        </div>
        <div
          className="ui-standards-soft-glass-roll-card__sample ui-standards-soft-glass-roll-card__sample--datetime"
          data-testid="ui-standard-date-soft-glass-roll-datetime"
        >
          <div className="ui-standards-soft-glass-roll-card__label">Roll calendar glass with roll calendar time</div>
          <div className="ui-standards-soft-glass-roll-card__datetime">
            <UiStandardsQdate
              color={SOFT_GLASS_ROLL_PRIMARY}
              ink={SOFT_GLASS_ROLL_INK}
              value={inlineDateTimeDate}
              appearance="soft-glass"
              variety="roll"
              showValue={false}
              onChange={(next) => {
                if (typeof next === "string") setInlineDateTimeDate(next);
              }}
              testId="ui-standard-date-soft-glass-roll-inline-dt-date"
            />
            <UiStandardsQtime
              color={SOFT_GLASS_ROLL_PRIMARY}
              ink={SOFT_GLASS_ROLL_INK}
              value={inlineDateTimeTime}
              appearance="soft-glass"
              variety="roll"
              showValue={false}
              onChange={(next) => {
                if (typeof next === "string") setInlineDateTimeTime(next);
              }}
              testId="ui-standard-date-soft-glass-roll-inline-dt-time"
            />
          </div>
          <div className="ui-standards-datetime-values ui-standards-soft-glass-roll-card__values">
            <div className="ui-standards-datetime-value" data-testid="ui-standard-date-soft-glass-roll-inline-dt-date-value">
              <span className="ui-standards-qdate__output-label">Value</span>
              <span className="ui-standards-qdate__output-text">{inlineDateTimeDate}</span>
            </div>
            <div className="ui-standards-datetime-value" data-testid="ui-standard-date-soft-glass-roll-inline-dt-time-value">
              <span className="ui-standards-qdate__output-label">Value</span>
              <span className="ui-standards-qdate__output-text">{inlineDateTimeTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Soft Glass date / time UI samples — calendar + field chrome as glass
 * (desktop + mobile). Personal Soft Glass only; Organization Date glass unchanged.
 */
function SoftGlassDateUiGlassSample(): ReactNode {
  const sampleDay = "2026-10-25";
  const [value, setValue] = useState(sampleDay);
  const display = value ? isoDateToDisplay(value) : "";
  return (
    <div
      className="ui-standards-soft-glass-ui-sample"
      data-shell="soft-glass"
      data-testid="ui-standard-date-soft-glass-ui-sample"
    >
      <div className="ui-standards-soft-glass-ui-sample__title">Soft Glass · Date UI</div>
      <p className="ui-standards-soft-glass-ui-sample__blurb">
        Calendar picker field and popover in Soft Glass — Clear / Today footer. Mobile keeps the same glass shell.
      </p>
      <div className="ui-standards-soft-glass-ui-sample__stack">
        <div className="ui-standards-date-preview-card ui-standards-date-preview-card--soft-glass ui-standards-soft-glass-ui-sample__field">
          <UiStandardsQinput
            label="Date"
            value={display}
            readOnly
            placeholder={SOFT_GLASS_DATE_INPUT_PLACEHOLDER}
            accent={SOFT_GLASS_ROLL_PRIMARY}
            fill={SOFT_GLASS_ROLL_PRIMARY}
            ink={SOFT_GLASS_ROLL_INK}
            appearance="outlined"
            clearable={Boolean(value)}
            clearMark="reset"
            onClear={() => setValue("")}
            suffix={<CalendarDays className="ui-standards-qinput__picker-icon" aria-hidden />}
            testId="ui-standard-date-soft-glass-ui-input"
          />
        </div>
        <UiStandardsQdate
          color={SOFT_GLASS_ROLL_PRIMARY}
          ink={SOFT_GLASS_ROLL_INK}
          value={value || sampleDay}
          today={todayIsoDate()}
          showToday
          showClear
          todayPlacement="footer"
          appearance="soft-glass"
          variety="calendar"
          showValue={false}
          onChange={(next) => {
            if (typeof next === "string") setValue(next);
          }}
          onClear={() => setValue("")}
          testId="ui-standard-date-soft-glass-ui-calendar"
        />
      </div>
    </div>
  );
}

/** Soft Glass Roll samples — sits below the Date playground (not in the Date samples gallery). */
export function UiStandardsSoftGlassRollSamples(): ReactNode {
  return (
    <div className="flex flex-col gap-4" data-testid="ui-standard-date-soft-glass-roll-samples">
      <SoftGlassDateUiGlassSample />
      <SoftGlassRollCard />
      <DateRow title="Soft Glass Roll" testId="ui-standard-date-soft-glass-roll-row" appearance="soft-glass" variety="roll" />
    </div>
  );
}

export function UiStandardsDateGallery(): ReactNode {
  return (
    <div className="flex flex-col gap-4" data-testid="ui-standard-date-gallery">
      <DateRow title="Standard" testId="ui-standard-date" />
      <DateRow title="Soft Glass" testId="ui-standard-date-soft-glass" appearance="soft-glass" />
      <DateRow title="Raised" testId="ui-standard-date-raised" appearance="raised" />
      <DateRow title="Gradient" testId="ui-standard-date-gradient" appearance="gradient" />
      <DateRow title="Flat" testId="ui-standard-date-flat" appearance="flat" />
      <DateRow title="Roll" testId="ui-standard-date-roll" variety="roll" />
      <DateRow title="Today" testId="ui-standard-date-today" showToday />
      <DateRow title="Range" testId="ui-standard-date-range" range />
      <DateRow title="Disabled" testId="ui-standard-date-disabled" disabled />
    </div>
  );
}
