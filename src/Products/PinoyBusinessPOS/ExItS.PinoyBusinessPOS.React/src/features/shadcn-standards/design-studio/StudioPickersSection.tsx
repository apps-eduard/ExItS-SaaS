import { useMemo, useState, type ReactNode } from "react";
import { Activity, CreditCard, Pencil, ShieldCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Button } from "@/components/shadcn/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { ExitsDatePicker } from "@/components/exits/date/ExitsDatePicker";
import { ExitsDateRangePicker } from "@/components/exits/date/ExitsDateRangePicker";
import { ExitsDateTimePicker } from "@/components/exits/date/ExitsDateTimePicker";
import { ExitsTimePicker } from "@/components/exits/date/ExitsTimePicker";
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import { TimePickerSheet } from "@/components/exits/date/TimePickerSheet";
import { ExitsBreadcrumb } from "@/components/exits/ExitsBreadcrumb";
import {
  ExitsTimeline,
  type ExitsTimelineItem,
} from "@/components/exits/ExitsTimeline";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import type { ExitsDateRange, ExitsTimeValue } from "@/components/exits/date/exits-date-utils";
import "@/components/exits/date/exits-date-field.css";
import "@/components/exits/exits-timeline.css";

const SHORT_CRUMBS = [
  { id: "home", label: "Studio", to: "/ui-standards/shadcn" },
  { id: "components", label: "Components" },
];

const DEEP_CRUMBS = [
  { id: "home", label: "Studio", to: "/ui-standards/shadcn" },
  { id: "org", label: "Organization", to: "/ui-standards/shadcn" },
  { id: "ops", label: "Operations", to: "/ui-standards/shadcn" },
  { id: "reports", label: "Reports", to: "/ui-standards/shadcn" },
  { id: "daily", label: "Daily summary" },
];

function StudioCard({
  title,
  description,
  children,
  wide,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Card className={wide ? "sm:col-span-2" : undefined}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function StudioPickersSection() {
  const controls = useDesignStudioControls();
  const size = controls.size === "sm" ? "sm" : controls.size === "lg" ? "lg" : "md";
  const [date, setDate] = useState<Date | null>(null);
  const [constrainedDate, setConstrainedDate] = useState<Date | null>(null);
  const [disabledDate, setDisabledDate] = useState<Date | null>(null);
  const [range, setRange] = useState<ExitsDateRange>({ from: null, to: null });
  const [time, setTime] = useState<ExitsTimeValue | null>({ hours: 9, minutes: 27 });
  const [time24, setTime24] = useState<ExitsTimeValue | null>({ hours: 14, minutes: 1 });
  const [timeStep5, setTimeStep5] = useState<ExitsTimeValue | null>({
    hours: 8,
    minutes: 0,
  });
  const [timeStep, setTimeStep] = useState<ExitsTimeValue | null>({ hours: 8, minutes: 0 });
  const [wheelPreview, setWheelPreview] = useState<ExitsTimeValue>({
    hours: 9,
    minutes: 27,
  });
  const [dateTime, setDateTime] = useState<Date | null>(
    () => new Date(2026, 10, 22, 9, 30, 0, 0),
  );
  const [dateTimeConstrained, setDateTimeConstrained] = useState<Date | null>(null);
  const [hour12, setHour12] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTime, setSheetTime] = useState<ExitsTimeValue | null>({
    hours: 14,
    minutes: 5,
  });
  const [timelineLoading, setTimelineLoading] = useState(false);

  const minDate = useMemo(() => new Date(2024, 0, 1), []);
  const maxDate = useMemo(() => new Date(2027, 11, 31), []);
  const minDateTime = useMemo(() => new Date(2026, 0, 1, 8, 0, 0, 0), []);
  const maxDateTime = useMemo(() => new Date(2026, 11, 31, 18, 0, 0, 0), []);
  const blockedWeekends = (day: Date) => day.getDay() === 0 || day.getDay() === 6;

  const timelineItems = useMemo<ExitsTimelineItem[]>(
    () => [
      {
        id: "1",
        title: "DEV sample — balance adjusted",
        description: "Fixture event for Design Studio only.",
        occurredAt: "2026-11-22 09:14",
        status: "success",
        statusLabel: "Settled",
        icon: CreditCard,
        details: <p>Amount ₱250.00 · Reference DEV-1001</p>,
      },
      {
        id: "2",
        title: "Record updated",
        description: "Customer note edited (sample).",
        occurredAt: "2026-11-21 16:02",
        status: "info",
        statusLabel: "Update",
        icon: Pencil,
      },
      {
        id: "3",
        title: "Access verified",
        description: "Staff session check passed.",
        occurredAt: "2026-11-20 11:40",
        status: "neutral",
        statusLabel: "Audit",
        icon: ShieldCheck,
      },
      {
        id: "4",
        title: "Warning sample",
        description: "Retry required on sync (fixture).",
        occurredAt: "2026-11-19 08:05",
        status: "warning",
        statusLabel: "Retry",
        icon: Activity,
      },
    ],
    [],
  );

  return (
    <div data-testid="studio-pickers-section">
      <div className="exits-design-studio__section-head">
        <h1>Pickers · Breadcrumb · Timeline · Popover</h1>
        <p>
          Live shared ExItS components (design-system size {controls.size} · density{" "}
          {controls.density}). DEV fixtures only — no production APIs.
        </p>
      </div>

      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard
          title="Date Picker"
          description="Floating Bottom Sheet on mobile (12px margins · 24px corners) · 336px popover desktop · month 3×4 / year 4×4 · Close discards draft · Clear / Today / Set date."
        >
          <div className="space-y-3">
            <ExitsDatePicker
              label="Due date"
              size={size}
              value={date}
              onChange={setDate}
              testId="studio-date-picker"
            />
            <ExitsDatePicker
              label="Dialog surface"
              size={size}
              value={date}
              onChange={setDate}
              surface="dialog"
              testId="studio-date-picker-dialog"
            />
            <ExitsDatePicker
              label="Min / max (2024–2027)"
              size={size}
              value={constrainedDate}
              onChange={setConstrainedDate}
              minDate={minDate}
              maxDate={maxDate}
              testId="studio-date-picker-minmax"
            />
            <ExitsDatePicker
              label="Weekends disabled"
              size={size}
              value={disabledDate}
              onChange={setDisabledDate}
              disabledDates={blockedWeekends}
              testId="studio-date-picker-disabled-dates"
            />
            <ExitsDatePicker
              label="Disabled"
              size={size}
              disabled
              defaultValue={new Date(2026, 10, 15)}
              testId="studio-date-picker-disabled"
            />
            <ExitsDatePicker
              label="Invalid sample"
              size={size}
              invalid
              placeholder="Required"
              testId="studio-date-picker-invalid"
            />
          </div>
        </StudioCard>

        <StudioCard
          title="Date Range Picker"
          description="Floating Bottom Sheet on mobile · 360px popover desktop · 3×2 presets · Selected range header · Clear / Apply range. Close discards draft."
        >
          <ExitsDateRangePicker
            label="Report window"
            size={size}
            value={range}
            onChange={setRange}
            minDate={minDate}
            maxDate={maxDate}
            testId="studio-date-range-picker"
          />
        </StudioCard>

        <StudioCard
          title="Time Picker"
          description="Floating Bottom Sheet on mobile · 300px popover desktop · compact 220px wheel · Clear / Now / Set time. Surfaces: Auto · Floating · Standard Sheet · Dialog."
        >
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={hour12 ? "default" : "outline"}
                onClick={() => setHour12(true)}
              >
                12H
              </Button>
              <Button
                size="sm"
                variant={!hour12 ? "default" : "outline"}
                onClick={() => setHour12(false)}
              >
                24H
              </Button>
            </div>
            <ExitsTimePicker
              label={
                hour12
                  ? "Reminder time (12H · Auto floating)"
                  : "Reminder time (24H · Auto floating)"
              }
              size={size}
              hour12={hour12}
              value={time}
              onChange={setTime}
              testId="studio-time-picker"
            />
            <ExitsTimePicker
              label="Floating surface (forced)"
              size={size}
              hour12={hour12}
              value={time}
              onChange={setTime}
              surface="floating"
              testId="studio-time-picker-floating"
            />
            <ExitsTimePicker
              label="Standard Sheet surface"
              size={size}
              hour12={hour12}
              value={time}
              onChange={setTime}
              surface="sheet"
              testId="studio-time-picker-standard-sheet"
            />
            <ExitsTimePicker
              label="Dialog surface"
              size={size}
              hour12={hour12}
              value={time}
              onChange={setTime}
              surface="dialog"
              testId="studio-time-picker-dialog"
            />
            <ExitsTimePicker
              label="24H · 1-minute default"
              size={size}
              hour12={false}
              value={time24}
              onChange={setTime24}
              testId="studio-time-picker-24h"
            />
            <ExitsTimePicker
              label="Minute step 5 (override)"
              size={size}
              hour12
              minuteStep={5}
              value={timeStep5}
              onChange={setTimeStep5}
              testId="studio-time-picker-step-5"
            />
            <ExitsTimePicker
              label="Minute step 15 (override)"
              size={size}
              hour12
              minuteStep={15}
              value={timeStep}
              onChange={setTimeStep}
              testId="studio-time-picker-step"
            />
            <ExitsTimePicker
              label="Disabled"
              size={size}
              disabled
              defaultValue={{ hours: 10, minutes: 0 }}
              testId="studio-time-picker-disabled"
            />
          </div>
        </StudioCard>

        <StudioCard
          title="Time Picker Sheet"
          description="Legacy TimePickerSheet demo · Standard edge sheet · 5-min step. Prefer ExitsTimePicker surface=floating for product."
        >
          <div className="space-y-3">
            <Button
              type="button"
              size="sm"
              data-testid="studio-time-picker-sheet-open"
              onClick={() => setSheetOpen(true)}
            >
              Open time sheet
            </Button>
            <p className="text-sm text-muted-foreground" data-testid="studio-time-picker-sheet-value">
              {sheetTime
                ? `Committed ${String(sheetTime.hours).padStart(2, "0")}:${String(sheetTime.minutes).padStart(2, "0")}`
                : "No time set"}
            </p>
            <TimePickerSheet
              isOpen={sheetOpen}
              onClose={() => setSheetOpen(false)}
              onConfirm={setSheetTime}
              value={sheetTime}
              hour12={hour12}
              minuteStep={5}
              title="Reminder time"
              testId="studio-time-picker-sheet"
            />
            <p className="text-xs text-muted-foreground">
              Tip: pass <code className="rounded bg-muted px-1">minuteStep=&#123;1&#125;</code> for
              exact minutes. Accent uses theme primary (Violet ≈ #7C3AED).
            </p>
          </div>
        </StudioCard>

        <StudioCard
          title="Rolling Time Wheel"
          description="Shared ExitsTimeWheel — continuous soft primary rail · 5 rows · 32px desktop / 44px mobile · scroll-snap · AM/PM narrow column."
        >
          <div className="space-y-3">
            <ExitsTimeWheel
              value={wheelPreview}
              onChange={setWheelPreview}
              hour12={hour12}
              testId="studio-time-wheel"
            />
            <p className="text-sm text-muted-foreground" data-testid="studio-time-wheel-value">
              Draft {wheelPreview.hours.toString().padStart(2, "0")}:
              {wheelPreview.minutes.toString().padStart(2, "0")}
            </p>
          </div>
        </StudioCard>

        <StudioCard
          title="DateTime Picker"
          description="Floating Sheet / 360px popover · Animate UI Date|Time tabs · shared Calendar + compact Time Wheel · Clear / Now / Set."
          wide
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <ExitsDateTimePicker
              label="Appointment"
              size={size}
              hour12={hour12}
              value={dateTime}
              onChange={setDateTime}
              testId="studio-datetime-picker"
            />
            <ExitsDateTimePicker
              label="Min / max (2026 · 08:00–18:00)"
              size={size}
              hour12={hour12}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              value={dateTimeConstrained}
              onChange={setDateTimeConstrained}
              testId="studio-datetime-picker-minmax"
            />
            <ExitsDateTimePicker
              label="Disabled"
              size={size}
              disabled
              defaultValue={new Date(2026, 10, 22, 9, 30)}
              testId="studio-datetime-picker-disabled"
            />
          </div>
        </StudioCard>

        <StudioCard title="Popover" description="Animate UI fade+scale · collision aware.">
          <Popover>
            <PopoverTrigger asChild>
              <Button size={size === "md" ? "default" : size} variant="outline" data-testid="studio-popover-trigger">
                Open popover
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64" data-testid="studio-popover-content">
              <p className="text-sm font-medium">Shared Popover</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Anchored content with Escape / outside dismiss. Not a dialog.
              </p>
            </PopoverContent>
          </Popover>
        </StudioCard>

        <StudioCard title="Breadcrumb" description="Short, deep (overflow), and narrow-friendly." wide>
          <div className="space-y-4">
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Short path</p>
              <ExitsBreadcrumb items={SHORT_CRUMBS} testId="studio-breadcrumb-short" />
            </div>
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Deep path (overflow menu)</p>
              <ExitsBreadcrumb items={DEEP_CRUMBS} maxItems={3} testId="studio-breadcrumb-deep" />
            </div>
          </div>
        </StudioCard>

        <StudioCard title="Timeline" description="DEV fixture activity — expandable details." wide>
          <div className="mb-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setTimelineLoading(true);
                window.setTimeout(() => setTimelineLoading(false), 600);
              }}
            >
              Preview loading
            </Button>
          </div>
          <ExitsTimeline
            items={timelineItems}
            loading={timelineLoading}
            testId="studio-timeline"
          />
        </StudioCard>
      </div>
    </div>
  );
}
