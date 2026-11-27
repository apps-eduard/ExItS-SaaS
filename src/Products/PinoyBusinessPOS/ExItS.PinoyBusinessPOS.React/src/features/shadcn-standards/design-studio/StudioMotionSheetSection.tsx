import { useState, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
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
    </div>
  );
}
