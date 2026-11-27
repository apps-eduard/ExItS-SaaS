import { useState, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import { PersonalPageTransitionDemo } from "@/features/personal/PersonalPageTransition";
import {
  PERSONAL_PAGE_TRANSITION_MS,
  PERSONAL_PAGE_TRANSITION_TRAVEL_PX,
  type PersonalPageTransitionKind,
} from "@/features/personal/personal-page-transitions";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { EXITS_EASE_OUT_CSS, EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";
import "@/features/personal/personal-page-transitions.css";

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
    <section className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}>
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

const SAMPLES: ReadonlyArray<{
  kind: Exclude<PersonalPageTransitionKind, "none">;
  title: string;
  blurb: string;
  duration: number;
}> = [
  {
    kind: "fade",
    title: "Content fade",
    blurb: "Primary tab / sidebar cross-nav",
    duration: PERSONAL_PAGE_TRANSITION_MS.fade,
  },
  {
    kind: "forward",
    title: "Forward detail",
    blurb: "List → detail (fade + slight horizontal entrance)",
    duration: PERSONAL_PAGE_TRANSITION_MS.detail,
  },
  {
    kind: "back",
    title: "Reverse / back",
    blurb: "Detail → list / browser back",
    duration: PERSONAL_PAGE_TRANSITION_MS.detail,
  },
  {
    kind: "form",
    title: "Full-screen form",
    blurb: "Subtle upward entrance",
    duration: PERSONAL_PAGE_TRANSITION_MS.form,
  },
];

/**
 * Design Studio — live production Personal page transition primitives.
 */
export function StudioPageTransitionsSection() {
  const controls = useOptionalDesignStudioControls();
  const reduceMotion = Boolean(controls?.reducedMotionPreview);
  const [replay, setReplay] = useState<Record<string, number>>({
    fade: 0,
    forward: 0,
    back: 0,
    form: 0,
  });

  function replayKind(kind: string) {
    setReplay((prev) => ({ ...prev, [kind]: (prev[kind] ?? 0) + 1 }));
  }

  return (
    <div data-testid="studio-page-transitions">
      <div className="exits-design-studio__section-head">
        <h1>Page Transitions</h1>
        <p>
          Production PersonalShell enter transitions — native CSS + ExItS motion tokens. Chrome
          (Top Bar, Sidebar, Bottom Nav) stays mounted. Reduced-motion preview:{" "}
          {reduceMotion ? "on (instant)" : "off"}.
        </p>
      </div>

      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard
          title="Tokens"
          description="Durations, easing, and ownership — same modules production uses."
          wide
        >
          <ul className="m-0 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
            <li>
              Fade {PERSONAL_PAGE_TRANSITION_MS.fade}ms · Detail {PERSONAL_PAGE_TRANSITION_MS.detail}
              ms · Form {PERSONAL_PAGE_TRANSITION_MS.form}ms · Header{" "}
              {PERSONAL_PAGE_TRANSITION_MS.header}ms
            </li>
            <li>
              Travel ≈ {PERSONAL_PAGE_TRANSITION_TRAVEL_PX}px · Ease {EXITS_EASE_OUT_CSS}
            </li>
            <li>
              Shared ladder: Fast {EXITS_MOTION_MS.fast} / Normal {EXITS_MOTION_MS.normal} /
              Expressive {EXITS_MOTION_MS.expressive}ms
            </li>
            <li>
              Owner: <code>PersonalShell</code> → <code>PersonalPageTransition</code>. Pages must
              not wrap themselves in global route transitions.
            </li>
          </ul>
        </StudioCard>

        {SAMPLES.map((sample) => (
          <StudioCard
            key={sample.kind}
            title={sample.title}
            description={`${sample.blurb} · ${sample.duration}ms`}
          >
            <PersonalPageTransitionDemo
              kind={sample.kind}
              replayKey={replay[sample.kind] ?? 0}
              label={sample.title}
              reduceMotion={reduceMotion}
            />
            <Button
              className="mt-3"
              size="sm"
              variant="outline"
              type="button"
              onClick={() => replayKind(sample.kind)}
            >
              Replay
            </Button>
          </StudioCard>
        ))}

        <StudioCard
          title="Instant reduced-motion"
          description={`Same primitives with data-transition="none" (${PERSONAL_PAGE_TRANSITION_MS.reduced}ms).`}
        >
          <PersonalPageTransitionDemo
            kind="fade"
            replayKey={replay.fade ?? 0}
            label="Instant (reduced)"
            reduceMotion
            testId="personal-page-transition-demo-reduced"
          />
        </StudioCard>
      </div>
    </div>
  );
}
