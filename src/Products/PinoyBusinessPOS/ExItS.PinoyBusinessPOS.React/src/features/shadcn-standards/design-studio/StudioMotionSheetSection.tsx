import { useState, type ReactNode } from "react";
import {
  ExitsActionSheet,
  EXITS_ACTION_SHEET_SAMPLE_ACTIONS,
} from "@/components/exits/ExitsActionSheet";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { ExitsDatePicker } from "@/components/exits/date/ExitsDatePicker";
import { ExitsDateTimePicker } from "@/components/exits/date/ExitsDateTimePicker";
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import {
  ExitsMotionSheet,
  EXITS_MOTION_SHEET_DISMISS_PX,
  EXITS_MOTION_SHEET_DISMISS_VELOCITY,
} from "@/components/exits/ExitsMotionSheet";
import { AppearancePrimaryColorSelector } from "@/features/shadcn-standards/design-studio/AppearancePrimaryColorSelector";
import {
  useDesignStudioControls,
  type StudioPalette,
} from "@/features/shadcn-standards/design-studio/studio-controls";
import { buttonPropsFromActionPreset } from "@/lib/design-system/exits-button-action-presets";
import "@/features/shadcn-standards/design-studio/appearance-drawer.css";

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
    <section
      className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}
      data-testid={
        title === "Motion Sheet Modal" ? "studio-motion-sheet-modal" : undefined
      }
    >
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

/**
 * Design Studio — live ExitsMotionSheet + compact primary color selector.
 * Demo-only open state; palette writes stay in Studio preview storage.
 */
export function StudioMotionSheetSection() {
  const controls = useDesignStudioControls();
  const [shortOpen, setShortOpen] = useState(false);
  const [longOpen, setLongOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [tallOpen, setTallOpen] = useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const [formShortOpen, setFormShortOpen] = useState(false);
  const [formLongOpen, setFormLongOpen] = useState(false);
  const [formNestedOpen, setFormNestedOpen] = useState(false);
  const [nestedDate, setNestedDate] = useState<Date | null>(null);
  const [nestedDateTime, setNestedDateTime] = useState<Date | null>(null);
  const [nestedPriority, setNestedPriority] = useState("Normal");
  const cancelProps = buttonPropsFromActionPreset("cancel");
  const saveProps = buttonPropsFromActionPreset("save");

  return (
    <div data-testid="studio-motion-sheet">
      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard
          title="Motion Sheet Modal"
          description="Production ExitsMotionSheet — spring enter/exit, handle drag-to-dismiss, backdrop sync, anchored footer. No Motion+."
          wide
        >
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => setShortOpen(true)} data-testid="studio-motion-sheet-short">
              Short content
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLongOpen(true)}
              data-testid="studio-motion-sheet-long"
            >
              Long scrollable
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPrefsOpen(true)}
              data-testid="studio-motion-sheet-prefs"
            >
              Preferences sample
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTallOpen(true)}
              data-testid="studio-motion-sheet-tall"
            >
              Max 70dvh
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setActionOpen(true)}
              data-testid="studio-action-sheet-open"
            >
              Action sheet
            </Button>
          </div>
          <ul className="mt-3 m-0 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
            <li>
              Dismiss ≥ {EXITS_MOTION_SHEET_DISMISS_PX}px or velocity ≥{" "}
              {EXITS_MOTION_SHEET_DISMISS_VELOCITY}px/s
            </li>
            <li>Handle-only drag — body scroll does not dismiss</li>
            <li>Desktop: right panel · Mobile: bottom sheet (90dvh max)</li>
            <li>Reduced-motion preview: {controls.reducedMotionPreview ? "on" : "off"}</li>
          </ul>
        </StudioCard>

        <StudioCard
          title="Form Sheet (shared)"
          description="Production ExitsFormSheet — content-driven height · expands to viewport max · body scrolls only at max · sticky header/footer · scroll resets on open."
          wide
        >
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => setFormShortOpen(true)}
              data-testid="studio-form-sheet-short"
            >
              Short form
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormLongOpen(true)}
              data-testid="studio-form-sheet-long"
            >
              Long form
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormNestedOpen(true)}
              data-testid="studio-form-sheet-nested-picker"
            >
              Nested overlays
            </Button>
          </div>
          <p className="mt-2 m-0 text-xs text-muted-foreground">
            Nested Select / pickers auto-detect the Form Sheet host — open above the sheet without page z-index props.
          </p>
        </StudioCard>

        <StudioCard
          title="Primary color selector"
          description="Compact five-swatch row — same component Appearance Preferences uses. Studio preview only."
          wide
        >
          <div className="mx-auto w-full max-w-[320px]" data-testid="studio-primary-color-320">
            <div className="exits-appearance__label mb-2" id="studio-palette-demo">
              Primary color
            </div>
            <AppearancePrimaryColorSelector
              value={controls.palette}
              onChange={(palette: StudioPalette) => controls.setPalette(palette)}
              labelledBy="studio-palette-demo"
              testId="studio-appearance-primary-colors"
            />
          </div>
        </StudioCard>
      </div>

      <ExitsMotionSheet
        open={shortOpen}
        onOpenChange={setShortOpen}
        title="Short sheet"
        description="Spring entrance with anchored footer."
        testId="studio-motion-sheet-short-panel"
        footer={
          <Button type="button" className="w-full" onClick={() => setShortOpen(false)}>
            Done
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground m-0">
          Drag the handle downward to dismiss. Tap the backdrop or press Escape.
        </p>
      </ExitsMotionSheet>

      <ExitsMotionSheet
        open={longOpen}
        onOpenChange={setLongOpen}
        title="Scrollable sheet"
        description="Body scrolls independently of drag-to-dismiss."
        testId="studio-motion-sheet-long-panel"
        footer={
          <Button type="button" variant="outline" className="w-full" onClick={() => setLongOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3 text-sm text-muted-foreground">
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i} className="m-0">
              Scroll sample line {i + 1}. Dragging the handle dismisses; scrolling this body does not.
            </p>
          ))}
        </div>
      </ExitsMotionSheet>

      <ExitsMotionSheet
        open={prefsOpen}
        onOpenChange={setPrefsOpen}
        title="Appearance Preferences"
        description="Personalize your ExItS experience. Preview changes apply temporarily."
        testId="studio-motion-sheet-prefs-panel"
        footer={
          <Button type="button" variant="outline" className="w-full" onClick={() => setPrefsOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="exits-appearance__field">
          <div className="exits-appearance__label" id="studio-prefs-palette">
            Primary color
          </div>
          <AppearancePrimaryColorSelector
            value={controls.palette}
            onChange={controls.setPalette}
            labelledBy="studio-prefs-palette"
          />
        </div>
      </ExitsMotionSheet>

      <ExitsMotionSheet
        open={tallOpen}
        onOpenChange={setTallOpen}
        title="70dvh max"
        description="Configurable maximum height."
        maxHeight="70dvh"
        testId="studio-motion-sheet-tall-panel"
      >
        <p className="text-sm text-muted-foreground m-0">
          maxHeight=&quot;70dvh&quot; — content-driven up to the cap.
        </p>
      </ExitsMotionSheet>

      <ExitsActionSheet
        open={actionOpen}
        onOpenChange={setActionOpen}
        title="Add person"
        actions={EXITS_ACTION_SHEET_SAMPLE_ACTIONS}
        testId="studio-action-sheet-panel"
        panelId="studio-action-sheet"
      />

      <ExitsFormSheet
        open={formShortOpen}
        onOpenChange={setFormShortOpen}
        title="Short form sheet"
        testId="studio-form-sheet-short-panel"
        formTestId="studio-form-sheet-short-form"
        footer={
          <>
            <Button
              type="button"
              variant={cancelProps?.variant ?? "outline"}
              tone={cancelProps?.tone ?? "neutral"}
              className="w-full min-w-0"
              onClick={() => setFormShortOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={saveProps?.variant ?? "solid"}
              tone={saveProps?.tone ?? "primary"}
              className="w-full min-w-0"
            >
              Save
            </Button>
          </>
        }
        onSubmit={(event) => {
          event.preventDefault();
          setFormShortOpen(false);
        }}
      >
        <p className="m-0 text-sm text-muted-foreground">
          Compact content — sheet height hugs this block; no empty full-viewport stretch.
        </p>
      </ExitsFormSheet>

      <ExitsFormSheet
        open={formNestedOpen}
        onOpenChange={setFormNestedOpen}
        title="Nested overlay form"
        testId="studio-form-sheet-nested-panel"
        formTestId="studio-form-sheet-nested-form"
        footer={
          <>
            <Button
              type="button"
              variant={cancelProps?.variant ?? "outline"}
              tone={cancelProps?.tone ?? "neutral"}
              className="w-full min-w-0"
              onClick={() => setFormNestedOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={saveProps?.variant ?? "solid"}
              tone={saveProps?.tone ?? "primary"}
              className="w-full min-w-0"
            >
              Save
            </Button>
          </>
        }
        onSubmit={(event) => {
          event.preventDefault();
          setFormNestedOpen(false);
        }}
      >
        <div className="flex flex-col gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Label htmlFor="studio-nested-priority">Priority</Label>
            <ExitsSelect
              id="studio-nested-priority"
              value={nestedPriority}
              onChange={setNestedPriority}
              options={[
                { value: "Low", label: "Low" },
                { value: "Normal", label: "Normal" },
                { value: "High", label: "High" },
              ]}
              testId="studio-nested-priority"
              aria-label="Priority"
            />
          </div>
          <ExitsDatePicker
            label="Due date"
            value={nestedDate}
            onChange={setNestedDate}
            clearable
            testId="studio-nested-date"
          />
          <ExitsDateTimePicker
            label="Reminder"
            value={nestedDateTime}
            onChange={setNestedDateTime}
            clearable
            testId="studio-nested-datetime"
          />
        </div>
      </ExitsFormSheet>

      <ExitsFormSheet
        open={formLongOpen}
        onOpenChange={setFormLongOpen}
        title="Long form sheet"
        testId="studio-form-sheet-long-panel"
        formTestId="studio-form-sheet-long-form"
        footer={
          <>
            <Button
              type="button"
              variant={cancelProps?.variant ?? "outline"}
              tone={cancelProps?.tone ?? "neutral"}
              className="w-full min-w-0"
              onClick={() => setFormLongOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={saveProps?.variant ?? "solid"}
              tone={saveProps?.tone ?? "primary"}
              className="w-full min-w-0"
            >
              Save
            </Button>
          </>
        }
        onSubmit={(event) => {
          event.preventDefault();
          setFormLongOpen(false);
        }}
      >
        <div className="flex flex-col gap-3 text-sm text-muted-foreground">
          {Array.from({ length: 28 }, (_, i) => (
            <p key={i} className="m-0">
              Form line {i + 1}. Header and footer stay fixed; body scrolls after max height.
            </p>
          ))}
        </div>
      </ExitsFormSheet>
    </div>
  );
}

